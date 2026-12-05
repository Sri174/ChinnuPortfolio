import { useEffect, useRef } from "react";
import type { MutableRefObject } from "react";

/**
 * Frame-sequence character cut out of a generated video (24 fps), packed in sprite atlases.
 * Everything is continuous: actions play the real video frames forwards/backwards, the in-between
 * video frames are blended (no judder), and the few unavoidable jumps are matched dissolves.
 *
 *  idle  : smiling, smooth breathing loop
 *  gaze  : head turns toward the cursor (can be mirrored for a cursor on the other side)
 *  cross : arms cross and hold; leaving plays it backwards into idle
 *  wave  : (cross ->) uncross and wave hello -> idle
 */

export type CharInput = {
  /** keep the arms crossed while true */
  hold: boolean;
  /** play the wave once (set to true; the engine resets it) */
  wave: boolean;
};

type Manifest = {
  w: number;
  h: number;
  cols: number;
  rows: number;
  axis: number;
  atlases: string[];
  frames: [number, number, number][];
  match: { gazeIn: number; gazeIdle: number; waveIdle: number; waveHold: number };
};

const IDLE_C = 89;
const IDLE_A = 11;
const CROSS_END = 120;
const HOLD_C = 129;
const HOLD_A = 9;
const WAVE_END = 210;
const GAZE_MAX = 60;

type Mode = "idle" | "gaze" | "cross" | "wave";

export default function CharacterSprite({
  name,
  input,
  active,
  reduced,
  mirror = false,
  noGaze = false,
  className = "block h-full w-full",
}: {
  name: string;
  input: MutableRefObject<CharInput>;
  active: boolean;
  reduced: boolean;
  /** allow looking toward a cursor on the character's right by mirroring the gaze frames */
  mirror?: boolean;
  /** keep her facing front (only cross / wave actions) */
  noGaze?: boolean;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: -1, y: -1 });
  const store = useRef<{
    man: Manifest | null;
    imgs: (ImageBitmap | HTMLImageElement | HTMLCanvasElement | null)[];
    bmps: Map<number, HTMLCanvasElement>;
    loaded: boolean;
    started: boolean;
  }>({
    man: null,
    imgs: [],
    bmps: new Map(),
    loaded: false,
    started: false,
  });

  // load manifest + atlases once the footer/hero is near the viewport
  useEffect(() => {
    const s = store.current;
    if (!active || s.started) return;
    s.started = true;
    let dead = false;
    (async () => {
      const man: Manifest = await fetch(`/char/${name}.json?v=3`).then((r) => r.json());
      if (dead) return;
      s.man = man;
      s.imgs = man.atlases.map(() => null);
      let done = 0;
      const load = async (i: number) => {
        const img = new Image();
        img.src = `/char/${man.atlases[i]}?v=3`;
        try {
          await img.decode();
        } catch {
          /* ignore */
        }
        // slice the atlas into one small canvas per frame (createImageBitmap slicing re-decodes the atlas on every call and freezes the page)
        for (const [f, a, c] of man.frames) {
          if (a !== i) continue;
          const cvf = document.createElement("canvas");
          cvf.width = man.w;
          cvf.height = man.h;
          cvf.getContext("2d")!.drawImage(img, (c % man.cols) * man.w, Math.floor(c / man.cols) * man.h, man.w, man.h, 0, 0, man.w, man.h);
          s.bmps.set(f, cvf);
        }
        s.imgs[i] = document.createElement("canvas");
        done++;
        if (done === man.atlases.length) s.loaded = true;
      };
      // atlas 0 first (idle), then the rest two at a time
      await load(0);
      const rest = man.atlases.map((_, i) => i).slice(1);
      while (rest.length && !dead) await Promise.all(rest.splice(0, 2).map(load));
    })();
    return () => {
      dead = true;
    };
  }, [active, name]);

  useEffect(() => {
    const onMove = (ev: PointerEvent) => {
      pointer.current.x = ev.clientX;
      pointer.current.y = ev.clientY;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => {
    if (!active) return;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const s = store.current;
    let raf = 0;
    let last = performance.now();

    const E = {
      mode: "idle" as Mode,
      pos: IDLE_C,
      phase: 0,
      flip: false,
      fade: 1,
      prevPos: IDLE_C,
      prevFlip: false,
      init: false,
      cell: new Map<number, [number, number]>(),
      avail: [] as number[],
    };

    const prepare = (man: Manifest) => {
      E.cell.clear();
      for (const [f, a, c] of man.frames) E.cell.set(f, [a, c]);
      E.avail = [...E.cell.keys()].sort((a, b) => a - b);
      cv.width = man.w;
      cv.height = man.h;
    };

    // two nearest available video frames around a (fractional) position
    const bracket = (pos: number): [number, number, number] => {
      const av = E.avail;
      if (pos <= av[0]) return [av[0], av[0], 0];
      if (pos >= av[av.length - 1]) return [av[av.length - 1], av[av.length - 1], 0];
      let lo = 0;
      let hi = av.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (av[mid] <= pos) lo = mid;
        else hi = mid;
      }
      const w = (pos - av[lo]) / (av[hi] - av[lo]);
      // consecutive video frames (fast motion, e.g. the wave): show the nearest one, blending would ghost the hand
      if (av[hi] - av[lo] === 1) return w < 0.5 ? [av[lo], av[lo], 0] : [av[hi], av[hi], 0];
      return [av[lo], av[hi], w];
    };

    const drawAt = (man: Manifest, pos: number, flip: boolean, alpha: number) => {
      if (alpha <= 0.004) return;
      const [fl, fu, w] = bracket(pos);
      ctx.save();
      if (flip) {
        ctx.translate(2 * man.axis, 0);
        ctx.scale(-1, 1);
      }
      const cell = (f: number, al: number) => {
        if (al <= 0.004) return;
        const [a, c] = E.cell.get(f)!;
        ctx.globalAlpha = al;
        const bmp = s.bmps.get(f);
        if (bmp) {
          ctx.drawImage(bmp, 0, 0);
          return;
        }
        const img = s.imgs[a];
        if (!img) return;
        ctx.drawImage(img, (c % man.cols) * man.w, Math.floor(c / man.cols) * man.h, man.w, man.h, 0, 0, man.w, man.h);
      };
      cell(fl, alpha * (1 - w));
      if (fu !== fl) cell(fu, alpha * w);
      ctx.restore();
    };

    // matched dissolve to a new state
    const goto = (mode: Mode, pos: number, flip = false) => {
      E.prevPos = E.pos;
      E.prevFlip = E.flip;
      E.fade = 0;
      E.mode = mode;
      E.pos = pos;
      E.flip = flip;
    };
    const toIdle = (pos = IDLE_C) => {
      E.mode = "idle";
      E.pos = pos;
      E.phase = Math.asin(Math.min(1, Math.max(-1, (pos - IDLE_C) / IDLE_A)));
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const man = s.man;
      if (!man || !s.imgs[0]) return;
      if (!E.avail.length) prepare(man);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const inp = input.current;

      if (reduced) {
        E.mode = "idle";
        E.pos = 84;
      } else if (s.loaded) {
        if (!E.init) {
          E.init = true;
          if (inp.hold) {
            goto("cross", HOLD_C);
            E.phase = -Math.PI / 2;
          }
        }
        const r = cv.getBoundingClientRect();
        const cx = r.left + r.width * (man.axis / man.w);
        const dx = pointer.current.x < 0 ? 0 : pointer.current.x - cx;
        const side = mirror && dx > 0 ? 1 : 0;
        const g = noGaze || pointer.current.x < 0 ? 0 : Math.min(Math.max(Math.abs(dx) / (window.innerWidth * 0.32), 0), 1) * (dx < 0 || side ? 1 : 0);

        const wantWave = inp.wave;
        if (wantWave && E.mode !== "wave") {
          if (E.mode === "gaze") goto("idle", man.match.gazeIdle);
          if (E.mode === "idle") toIdle(E.pos);
          E.mode = "wave";
          inp.wave = false;
        } else if (wantWave) inp.wave = false;

        if (E.mode === "idle") {
          E.phase += dt * 1.1;
          E.pos = IDLE_C + IDLE_A * Math.sin(E.phase);
          if (inp.hold) E.mode = "cross";
          else if (g > 0.12) goto("gaze", man.match.gazeIn, side === 1);
        } else if (E.mode === "gaze") {
          const wantFlip = side === 1;
          let target = man.match.gazeIn + g * (GAZE_MAX - man.match.gazeIn);
          if (wantFlip !== E.flip) {
            // cursor moved to the other side: look to the front first, then mirror
            target = man.match.gazeIn;
            if (E.pos < man.match.gazeIn + 4) E.flip = wantFlip;
          }
          E.pos += (target - E.pos) * (1 - Math.exp(-dt * 6.5));
          if (inp.hold) {
            goto("idle", man.match.gazeIdle);
            toIdle(man.match.gazeIdle);
            E.mode = "cross";
          } else if (g < 0.06 && E.pos < man.match.gazeIn + 1.2) {
            goto("idle", man.match.gazeIdle);
            toIdle(man.match.gazeIdle);
          }
        } else if (E.mode === "cross") {
          if (inp.hold) {
            if (E.pos < CROSS_END) E.pos = Math.min(CROSS_END, E.pos + dt * (E.pos < 102 ? 34 : 24));
            else {
              E.phase += dt * 1.2;
              // ease from wherever we are into the breathing loop around the hold frame
              const target = HOLD_C + HOLD_A * Math.sin(E.phase);
              E.pos += (target - E.pos) * (1 - Math.exp(-dt * 10));
            }
          } else {
            E.pos -= dt * 30;
            if (E.pos <= IDLE_C + IDLE_A) toIdle(Math.min(E.pos, IDLE_C + IDLE_A));
          }
        } else if (E.mode === "wave") {
          E.pos += dt * (E.pos < 102 ? 34 : 24);
          if (E.pos >= WAVE_END) {
            if (inp.hold) {
              goto("cross", man.match.waveHold);
              E.phase = -Math.PI / 2;
            } else {
              goto("idle", man.match.waveIdle);
              toIdle(man.match.waveIdle);
            }
          }
        }
        if (E.fade < 1) E.fade = Math.min(1, E.fade + dt / 0.22);
      }

      ctx.clearRect(0, 0, man.w, man.h);
      ctx.globalCompositeOperation = "lighter";
      if (E.fade < 1) {
        const t = E.fade * E.fade * (3 - 2 * E.fade);
        drawAt(man, E.prevPos, E.prevFlip, 1 - t);
        drawAt(man, E.pos, E.flip, t);
      } else drawAt(man, E.pos, E.flip, 1);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, input, reduced, mirror, noGaze]);

  return <canvas ref={canvas} className={className} aria-hidden />;
}

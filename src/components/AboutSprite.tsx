import { useEffect, useRef } from "react";
import type { MutableRefObject } from "react";

/**
 * About-section character (frame sequence cut out of a green-screen clip, 24 fps):
 *  intro : she walks in from the left, stops, crosses her arms, then slips her hands into her pockets
 *  idle  : confident stance with hands in pockets (subtle loop)
 *  hold  : (hover / tap) the clip plays backwards to the crossed-arms pose and holds it; release plays it forward again
 * Every state change is continuous playback of the clip, so nothing pops or flickers.
 */

export type AboutInput = { hold: boolean };

type Manifest = {
  w: number;
  h: number;
  cw: number;
  ch: number;
  cols: number;
  rows: number;
  cx: number;
  atlases: string[];
  frames: [number, number, number, number][]; // frame, atlas, cell, x offset
};

const INTRO_END = 168; // hands are in the pockets
const IDLE_C = 205;
const IDLE_A = 30;
const CROSS_C = 124;
const CROSS_A = 5;
const FPS = 24;

type Mode = "wait" | "intro" | "idle" | "toCross" | "cross" | "fromCross";

export default function AboutSprite({
  input,
  active,
  reduced,
  onReady,
  className = "block h-full w-full",
}: {
  input: MutableRefObject<AboutInput>;
  active: boolean;
  reduced: boolean;
  onReady?: (cx: number, w: number) => void;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const store = useRef<{ man: Manifest | null; bmps: Map<number, HTMLCanvasElement>; loaded: boolean; started: boolean }>({
    man: null,
    bmps: new Map(),
    loaded: false,
    started: false,
  });

  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      store.current.started = false; // allow a clean restart (React strict mode remount)
    };
  }, []);

  // load once she is near the viewport; keeps going even if the visitor scrolls away
  useEffect(() => {
    const s = store.current;
    if (!active || s.started) return;
    s.started = true;
    (async () => {
      const man: Manifest = await fetch("/char/about.json?v=3").then((r) => r.json());
      if (!alive.current) return;
      s.man = man;
      onReady?.(man.cx, man.w);
      const load = (i: number) => {
        const img = new Image();
        img.src = `/char/${man.atlases[i]}?v=3`;
        return img.decode().then(
          () => img,
          () => img,
        );
      };
      let pending = load(0);
      for (let i = 0; i < man.atlases.length && alive.current; i++) {
        const img = await pending;
        if (i + 1 < man.atlases.length) pending = load(i + 1); // fetch the next atlas while this one is sliced
        for (const [f, a, c] of man.frames) {
          if (a !== i) continue;
          // one small canvas per frame (slicing with createImageBitmap re-decodes the atlas every call and freezes the page)
          const cvf = document.createElement("canvas");
          cvf.width = man.cw;
          cvf.height = man.ch;
          cvf.getContext("2d")!.drawImage(img, (c % man.cols) * man.cw, Math.floor(c / man.cols) * man.ch, man.cw, man.ch, 0, 0, man.cw, man.ch);
          s.bmps.set(f, cvf);
        }
        await new Promise((r) => setTimeout(r, 0));
      }
      if (alive.current) s.loaded = true;
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const s = store.current;
    let raf = 0;
    let last = performance.now();

    const E = {
      mode: "wait" as Mode,
      pos: 0,
      phase: 0,
      prepared: false,
      avail: [] as number[],
      ox: new Map<number, number>(),
    };

    const draw = (man: Manifest, pos: number) => {
      const av = E.avail;
      let lo = 0;
      let hi = av.length - 1;
      if (pos <= av[0]) hi = lo;
      else if (pos >= av[hi]) lo = hi;
      else {
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1;
          if (av[mid] <= pos) lo = mid;
          else hi = mid;
        }
      }
      const fl = av[lo];
      const fu = av[hi];
      ctx.clearRect(0, 0, man.w, man.h);
      const put = (f: number, al: number) => {
        const b = s.bmps.get(f);
        if (!b || al <= 0.004) return;
        ctx.globalAlpha = al;
        ctx.drawImage(b, E.ox.get(f) ?? 0, 0);
      };
      if (fl === fu) put(fl, 1);
      else if (fu - fl === 1) put(pos - fl < 0.5 ? fl : fu, 1); // consecutive frames: no blending (it would ghost)
      else {
        const w = (pos - fl) / (fu - fl);
        ctx.globalCompositeOperation = "lighter";
        put(fl, 1 - w);
        put(fu, w);
        ctx.globalCompositeOperation = "source-over";
      }
      ctx.globalAlpha = 1;
    };

    const idleFrom = (pos: number) => {
      E.mode = "idle";
      E.phase = Math.asin(Math.min(1, Math.max(-1, (pos - IDLE_C) / IDLE_A)));
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const man = s.man;
      if (!man || !s.bmps.has(0)) return;
      if (!E.prepared) {
        E.prepared = true;
        cv.width = man.w;
        cv.height = man.h;
        for (const [f, , , ox] of man.frames) E.ox.set(f, ox);
        E.avail = [...E.ox.keys()].sort((a, b) => a - b);
        if (reduced) {
          E.mode = "idle";
          E.pos = IDLE_C;
        } else E.mode = "intro";
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const hold = input.current.hold;

      if (!reduced) {
        if (E.mode === "intro") {
          // frames stream in while the walk plays: wait (don't skip) if the next frame has not arrived yet
          const next = E.pos + dt * FPS;
          const need = E.avail.find((f) => f >= Math.ceil(next)) ?? INTRO_END;
          if (s.loaded || s.bmps.has(need)) E.pos = next;
          if (E.pos >= INTRO_END) {
            E.pos = INTRO_END;
            idleFrom(E.pos);
          }
        } else if (E.mode === "idle") {
          if (hold) E.mode = "toCross";
          else {
            E.phase += dt * 0.9;
            const t = IDLE_C + IDLE_A * Math.sin(E.phase);
            E.pos += (t - E.pos) * (1 - Math.exp(-dt * 12));
          }
        } else if (E.mode === "toCross") {
          if (!hold) E.mode = "fromCross";
          else {
            E.pos -= dt * FPS * 1.25;
            if (E.pos <= CROSS_C) {
              E.pos = CROSS_C;
              E.mode = "cross";
              E.phase = 0;
            }
          }
        } else if (E.mode === "cross") {
          if (!hold) E.mode = "fromCross";
          else {
            E.phase += dt * 1.2;
            const t = CROSS_C + CROSS_A * Math.sin(E.phase);
            E.pos += (t - E.pos) * (1 - Math.exp(-dt * 10));
          }
        } else if (E.mode === "fromCross") {
          if (hold) E.mode = "toCross";
          else {
            E.pos += dt * FPS * 1.1;
            if (E.pos >= IDLE_C - IDLE_A) idleFrom(E.pos);
          }
        }
      }
      draw(man, E.pos);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, input, reduced]);

  return <canvas ref={canvas} className={className} aria-hidden />;
}

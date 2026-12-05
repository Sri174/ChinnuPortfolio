import { useEffect, useRef } from "react";
import type { MutableRefObject } from "react";
import { heroEnergy } from "@/lib/heroEnergy";
import type { HeroInput } from "@/lib/heroInput";

/**
 * Hero character: frame sequence cut out of a green-screen clip (24 fps) packed in sprite atlases.
 *  idle  : she is working at her desk (typing loop)
 *  gaze  : cursor near her -> she looks up and follows the cursor left / right (real video frames)
 *  intro : (once) work -> notices you -> looks around -> smiles -> waves
 *  wave  : click -> waves hello
 *  point : a CTA button is hovered -> she points down at it
 * Frames between video frames are blended and every state change is either continuous video
 * playback or a short dissolve between matched frames, so nothing flickers.
 */


type Manifest = {
  w: number;
  h: number;
  cols: number;
  rows: number;
  axis: number;
  atlases: string[];
  frames: [number, number, number][];
  match: { waveGaze: number; pointGaze: number };
};

const IDLE_C = 30;
const IDLE_A = 25;
const IDLE_MAX = 56;
const GAZE_L = 84;
const GAZE_M = 122;
const GAZE_R = 156;
const WAVE_FROM = 176;
const WAVE_END = 240;
const POINT_C = 264;
const POINT_A = 6;

type Mode = "idle" | "gaze" | "greet" | "wave" | "point";

export default function HeroSprite({
  input,
  active,
  reduced,
  className = "block h-full w-full",
}: {
  input: MutableRefObject<HeroInput>;
  active: boolean;
  reduced: boolean;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: -1, y: -1 });
  const store = useRef<{ man: Manifest | null; imgs: (HTMLImageElement | null)[]; loaded: boolean; started: boolean }>({
    man: null,
    imgs: [],
    loaded: false,
    started: false,
  });

  useEffect(() => {
    const s = store.current;
    if (!active || s.started) return;
    s.started = true;
    let dead = false;
    (async () => {
      const man: Manifest = await fetch("/char/hero2.json").then((r) => r.json());
      if (dead) return;
      s.man = man;
      s.imgs = man.atlases.map(() => null);
      let done = 0;
      const load = async (i: number) => {
        const img = new Image();
        img.src = `/char/${man.atlases[i]}`;
        try {
          await img.decode();
        } catch {
          /* ignore */
        }
        s.imgs[i] = img;
        if (++done === man.atlases.length) s.loaded = true;
      };
      await load(0);
      const rest = man.atlases.map((_, i) => i).slice(1);
      while (rest.length && !dead) await Promise.all(rest.splice(0, 2).map(load));
    })();
    return () => {
      dead = true;
    };
  }, [active]);

  useEffect(() => {
    const onMove = (ev: PointerEvent) => {
      pointer.current.x = ev.clientX;
      pointer.current.y = ev.clientY;
    };
    const onLeave = () => {
      pointer.current.x = -1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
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
      fade: 1,
      prevPos: IDLE_C,
      lostAt: 0,
      intro: false,
      cell: new Map<number, [number, number]>(),
      avail: [] as number[],
    };

    const prepare = (man: Manifest) => {
      for (const [f, a, c] of man.frames) E.cell.set(f, [a, c]);
      E.avail = [...E.cell.keys()].sort((a, b) => a - b);
      cv.width = man.w;
      cv.height = man.h;
    };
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
      return [av[lo], av[hi], (pos - av[lo]) / (av[hi] - av[lo])];
    };
    const drawAt = (man: Manifest, pos: number, alpha: number) => {
      if (alpha <= 0.004) return;
      const [fl, fu, w] = bracket(pos);
      const cell = (f: number, al: number) => {
        if (al <= 0.004) return;
        const [a, c] = E.cell.get(f)!;
        const img = s.imgs[a];
        if (!img) return;
        ctx.globalAlpha = al;
        ctx.drawImage(img, (c % man.cols) * man.w, Math.floor(c / man.cols) * man.h, man.w, man.h, 0, 0, man.w, man.h);
      };
      cell(fl, alpha * (1 - w));
      if (fu !== fl) cell(fu, alpha * w);
    };
    const goto = (mode: Mode, pos: number) => {
      E.prevPos = E.pos;
      E.fade = 0;
      E.mode = mode;
      E.pos = pos;
    };
    const toIdle = (pos: number) => {
      E.mode = "idle";
      E.pos = pos;
      E.phase = Math.asin(Math.min(1, Math.max(-1, (pos - IDLE_C) / IDLE_A)));
    };
    const approach = (target: number, dt: number, maxSpeed: number) => {
      const d = target - E.pos;
      const step = d * (1 - Math.exp(-dt * 8));
      const lim = maxSpeed * dt;
      E.pos += Math.max(-lim, Math.min(lim, step));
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
        E.pos = 40;
        heroEnergy.target = 0;
      } else if (s.loaded) {
        // where is the cursor relative to her face? (anywhere on the page counts)
        const r = cv.getBoundingClientRect();
        const fx = r.left + r.width * (man.axis / man.w);
        const seen = pointer.current.x >= 0;
        if (seen) E.lostAt = now;
        const dx = seen ? pointer.current.x - fx : 0;
        const attentive = seen || now - E.lostAt < 900;
        const u = Math.max(-1, Math.min(1, dx / 520));
        const gazeTarget = u < 0 ? GAZE_M + u * (GAZE_M - GAZE_L) : GAZE_M + u * (GAZE_R - GAZE_M);

        // click -> full wave
        if (inp.wave) {
          inp.wave = false;
          if (E.mode !== "wave") goto("wave", WAVE_FROM);
        }

        if (E.mode === "idle") {
          E.phase += dt * 1.3;
          E.pos = IDLE_C + IDLE_A * Math.sin(E.phase);
          if (inp.point) goto("point", POINT_C);
          else if (inp.hover) goto("greet", WAVE_FROM);
          else if (attentive) E.mode = "gaze";
        } else if (E.mode === "gaze") {
          if (inp.point) goto("point", POINT_C);
          else if (inp.hover) goto("greet", WAVE_FROM);
          else if (!attentive) {
            approach(IDLE_C, dt, 52);
            if (E.pos <= IDLE_MAX) toIdle(Math.min(E.pos, IDLE_MAX));
          } else approach(gazeTarget, dt, 70);
        } else if (E.mode === "greet") {
          // greeting: raise the hand, then keep waving while the cursor stays on her
          if (E.pos < 200) E.pos += dt * 26;
          else {
            E.phase += dt * 3.2;
            const target = 216 + 14 * Math.sin(E.phase);
            E.pos += (target - E.pos) * (1 - Math.exp(-dt * 10));
          }
          if (inp.point) goto("point", POINT_C);
          else if (!inp.hover) {
            E.mode = "wave"; // finish the wave naturally
          }
        } else if (E.mode === "wave") {
          E.pos += dt * 26;
          if (E.pos >= WAVE_END) {
            goto("gaze", man.match.waveGaze);
            E.lostAt = now;
          }
        } else if (E.mode === "point") {
          E.phase += dt * 1.6;
          const target = POINT_C + POINT_A * Math.sin(E.phase);
          E.pos += (target - E.pos) * (1 - Math.exp(-dt * 10));
          if (!inp.point) {
            goto("gaze", man.match.pointGaze);
            E.lostAt = now;
          }
        }
        if (E.fade < 1) E.fade = Math.min(1, E.fade + dt / 0.24);

        // background network reacts
        heroEnergy.target = inp.hover || E.mode === "greet" || E.mode === "wave" || E.mode === "point" ? 1 : E.mode === "gaze" ? 0.55 : 0;
      }

      ctx.clearRect(0, 0, man.w, man.h);
      ctx.globalCompositeOperation = "lighter";
      if (E.fade < 1) {
        const t = E.fade * E.fade * (3 - 2 * E.fade);
        drawAt(man, E.prevPos, 1 - t);
        drawAt(man, E.pos, t);
      } else drawAt(man, E.pos, 1);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      heroEnergy.target = 0;
    };
  }, [active, input, reduced]);

  return <canvas ref={canvas} className={className} aria-hidden />;
}

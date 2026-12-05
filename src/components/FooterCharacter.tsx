import { useEffect, useRef } from "react";
import type { MutableRefObject } from "react";

/**
 * Frame-sequence character (cut-out from the generated video, 24 fps).
 *  idle   : smiling, gentle ping-pong
 *  gaze   : head turns toward a cursor on her left (frames 24 -> 60)
 *  cross  : hover -> arms cross, then hold; leaving plays it backwards
 *  wave   : click -> cross, uncross, wave hello, back to idle
 */

export type CharInput = { hover: boolean; wave: boolean };

const FRAME_W = 420;
const FRAME_H = 380;
const src = (i: number) => `/char/f_${String(i).padStart(3, "0")}.webp`;
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);

const IDLE: [number, number] = [78, 96];
const GAZE: [number, number] = [24, 60];
const CROSS_START = 102;
const HOLD: [number, number] = [120, 138];
const WAVE_END = 210;
const LOAD_ORDER = [...range(78, 101), ...range(102, 138), ...range(24, 60), ...range(139, 210)];

type Engine = {
  imgs: Map<number, HTMLImageElement>;
  mode: "idle" | "gaze" | "cross" | "wave";
  pos: number;
  dir: 1 | -1;
  prev: HTMLImageElement | null;
  fade: number;
  started: boolean;
};

export default function FooterCharacter({
  input,
  active,
  reduced,
}: {
  input: MutableRefObject<CharInput>;
  active: boolean;
  reduced: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const eng = useRef<Engine>({ imgs: new Map(), mode: "idle", pos: IDLE[0], dir: 1, prev: null, fade: 1, started: false });
  const pointer = useRef({ x: -1, y: -1 });

  // preload (only once the footer is near the viewport)
  useEffect(() => {
    const e = eng.current;
    if (!active || e.started) return;
    e.started = true;
    let cancelled = false;
    let next = 0;
    const loadNext = () => {
      if (cancelled || next >= LOAD_ORDER.length) return;
      const i = LOAD_ORDER[next++];
      const img = new Image();
      img.onload = () => {
        e.imgs.set(i, img);
        loadNext();
      };
      img.onerror = loadNext;
      img.src = src(i);
    };
    for (let k = 0; k < 6; k++) loadNext();
    return () => {
      cancelled = true;
    };
  }, [active]);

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
    const e = eng.current;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    let raf = 0;
    let last = performance.now();

    const nearest = (i: number) => {
      for (let d = 0; d < 40; d++) {
        const a = e.imgs.get(i - d) ?? e.imgs.get(i + d);
        if (a) return a;
      }
      return null;
    };
    const jump = (mode: Engine["mode"], pos: number) => {
      e.prev = nearest(Math.round(e.pos));
      e.fade = 0;
      e.mode = mode;
      e.pos = pos;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const inp = input.current;

      if (reduced) {
        e.mode = "idle";
        e.pos = 84;
      } else {
        // how far her left the cursor is (0 = not at all, 1 = far left)
        const cv2 = cv.getBoundingClientRect();
        const cx = cv2.left + cv2.width * 0.66;
        const g = pointer.current.x < 0 ? 0 : Math.min(Math.max((cx - pointer.current.x) / (window.innerWidth * 0.35), 0), 1);

        if (inp.wave && e.mode !== "wave") {
          inp.wave = false;
          if (e.mode === "cross" && e.pos >= HOLD[0] - 1) {
            e.mode = "wave";
          } else jump("wave", CROSS_START);
        } else if (inp.wave) inp.wave = false;

        if (e.mode === "idle") {
          e.pos += e.dir * dt * 14;
          if (e.pos >= IDLE[1]) { e.pos = IDLE[1]; e.dir = -1; }
          if (e.pos <= IDLE[0]) { e.pos = IDLE[0]; e.dir = 1; }
          if (inp.hover) jump("cross", CROSS_START);
          else if (g > 0.12) jump("gaze", GAZE[0]);
        } else if (e.mode === "gaze") {
          const target = GAZE[0] + g * (GAZE[1] - GAZE[0]);
          e.pos += (target - e.pos) * (1 - Math.exp(-dt * 7));
          if (inp.hover) jump("cross", CROSS_START);
          else if (g < 0.08 && e.pos < GAZE[0] + 1.5) jump("idle", IDLE[0]);
        } else if (e.mode === "cross") {
          if (inp.hover) {
            if (e.pos < HOLD[0]) e.pos = Math.min(HOLD[0], e.pos + dt * 24);
            else {
              e.pos += e.dir * dt * 10;
              if (e.pos >= HOLD[1]) { e.pos = HOLD[1]; e.dir = -1; }
              if (e.pos <= HOLD[0]) { e.pos = HOLD[0]; e.dir = 1; }
            }
          } else {
            e.pos -= dt * 30;
            if (e.pos <= CROSS_START) jump("idle", IDLE[1]);
          }
        } else if (e.mode === "wave") {
          e.pos += dt * 24;
          if (e.pos >= WAVE_END) {
            if (inp.hover) jump("cross", HOLD[0]);
            else jump("idle", IDLE[0]);
            e.dir = 1;
          }
        }
        if (e.fade < 1) e.fade = Math.min(1, e.fade + dt / 0.2);
      }

      const img = nearest(Math.round(e.pos));
      if (!img) return;
      ctx.clearRect(0, 0, FRAME_W, FRAME_H);
      ctx.drawImage(img, 0, 0, FRAME_W, FRAME_H);
      if (e.fade < 1 && e.prev) {
        ctx.globalAlpha = 1 - e.fade;
        ctx.drawImage(e.prev, 0, 0, FRAME_W, FRAME_H);
        ctx.globalAlpha = 1;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, input, reduced]);

  return <canvas ref={canvas} width={FRAME_W} height={FRAME_H} className="block h-full w-full" aria-hidden />;
}

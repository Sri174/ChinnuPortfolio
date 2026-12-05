import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { character } from "@/data/character";

type Zone = "idle" | "left" | "right" | "center";

/**
 * Cursor-reactive character.
 *  - cursor left of her  -> she looks left
 *  - cursor right of her -> she looks right
 *  - cursor over her     -> greeting sequence
 * Uses the clip at /character.mp4 when it exists (green background is keyed out),
 * otherwise falls back to the cut-out photo with a 3D head-turn.
 */
export default function CharacterVideo({ active }: { active: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hasVideo, setHasVideo] = useState(false);
  const [zone, setZone] = useState<Zone>("idle");
  const zoneRef = useRef<Zone>("idle");
  const busyUntil = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const photo = useAnimationControls();

  // does the clip exist? (the dev server answers unknown files with index.html, so check the type)
  useEffect(() => {
    let alive = true;
    fetch(character.src, { method: "HEAD" })
      .then((r) => alive && setHasVideo(r.ok && (r.headers.get("content-type") || "").startsWith("video")))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const seg = (z: Zone) => character.segments[z] as { start: number; end: number; loop?: boolean };

  const trigger = useCallback((z: Zone) => {
    const now = performance.now();
    if (z === zoneRef.current || now < busyUntil.current) return;
    zoneRef.current = z;
    setZone(z);
    const s = character.segments[z];
    const dur = hasVideo ? (s.end - s.start) * 1000 + character.holdMs : 2600;
    busyUntil.current = now + dur;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      zoneRef.current = "idle";
      setZone("idle");
    }, dur);
  }, [hasVideo]);

  // pointer position decides the reaction
  useEffect(() => {
    if (!active) return;
    const onMove = (e: PointerEvent) => {
      const el = wrap.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      const cx = r.left + r.width / 2;
      if (inside) trigger("center");
      else if (e.clientX < cx - r.width * 0.9) trigger("left");
      else if (e.clientX > cx + r.width * 0.9) trigger("right");
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [active, trigger]);

  // ---- video mode: play the segment of the current zone ----
  useEffect(() => {
    const v = video.current;
    if (!hasVideo || !v) return;
    const s = seg(zone);
    v.currentTime = s.start;
    v.play().catch(() => {});
  }, [zone, hasVideo]);

  // ---- video mode: segment looping/holding + green-screen keying ----
  useEffect(() => {
    const v = video.current;
    const c = canvas.current;
    if (!hasVideo || !v || !c || !active) return;
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    let raf = 0;
    const setSize = () => {
      const w = Math.min(v.videoWidth || 640, 640);
      c.width = w;
      c.height = Math.round(w * ((v.videoHeight || 800) / (v.videoWidth || 640)));
    };
    v.addEventListener("loadedmetadata", setSize);
    if (v.readyState >= 1) setSize();

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const s = seg(zoneRef.current);
      if (v.currentTime >= s.end - 0.04) {
        if (s.loop) v.currentTime = s.start;
        else v.pause();
      }
      if (v.readyState < 2 || !c.width) return;
      ctx.drawImage(v, 0, 0, c.width, c.height);
      if (!character.keyGreen) return;
      const img = ctx.getImageData(0, 0, c.width, c.height);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const over = g - Math.max(r, b);
        if (over > 18) {
          const a = over > 70 ? 0 : 1 - (over - 18) / 52; // soft edge
          d[i + 3] = a * 255;
          d[i + 1] = Math.min(g, Math.max(r, b)); // remove green spill
        } else if (over > 6) {
          d[i + 1] = Math.min(g, Math.max(r, b) + 4);
        }
      }
      ctx.putImageData(img, 0, 0);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      v.removeEventListener("loadedmetadata", setSize);
    };
  }, [hasVideo, active]);

  // ---- photo fallback: 3D head turn ----
  useEffect(() => {
    if (hasVideo) return;
    if (zone === "left") photo.start({ rotateY: -24, rotateZ: -2, scale: 1, y: 0, transition: { type: "spring", stiffness: 90, damping: 12 } });
    else if (zone === "right") photo.start({ rotateY: 24, rotateZ: 2, scale: 1, y: 0, transition: { type: "spring", stiffness: 90, damping: 12 } });
    else if (zone === "center")
      photo.start({ rotateY: 0, rotateZ: 0, scale: 1.05, y: [0, -14, 0, -8, 0], transition: { duration: 1.2, ease: "easeOut" } });
    else photo.start({ rotateY: 0, rotateZ: 0, scale: 1, y: 0, transition: { type: "spring", stiffness: 70, damping: 14 } });
  }, [zone, hasVideo, photo]);

  const bubble = zone === "idle" ? null : character.bubbles[zone];

  return (
    <div ref={wrap} className="relative h-full w-full" style={{ perspective: 900 }}>
      <AnimatePresence>
        {bubble && (
          <motion.div
            key={zone}
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4 }}
            className="pointer-events-none absolute -left-4 top-0 z-10 rounded-xl rounded-br-none border border-[#ffc300]/60 bg-[#000814]/90 px-3 py-1.5 text-[11px] font-medium text-white md:-left-24 md:top-2 md:text-xs"
          >
            <span className="block whitespace-nowrap">{bubble}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {hasVideo ? (
        <>
          <video
            ref={video}
            src={character.src}
            muted
            playsInline
            preload="auto"
            className="pointer-events-none absolute h-px w-px opacity-0"
          />
          <canvas ref={canvas} className="absolute inset-x-0 bottom-0 block w-full" style={{ filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.5))" }} />
        </>
      ) : (
        <motion.img
          src={character.fallbackImage}
          alt=""
          draggable={false}
          animate={photo}
          className="absolute inset-x-0 bottom-0 block w-full select-none"
          style={{ transformStyle: "preserve-3d", filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.5))" }}
        />
      )}
    </div>
  );
}

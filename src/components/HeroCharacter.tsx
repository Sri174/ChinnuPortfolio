import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useSpring, useTransform } from "framer-motion";
import HeroSprite from "@/components/HeroSprite";
import { heroInput } from "@/lib/heroInput";
import { heroEnergy } from "@/lib/heroEnergy";
import { usePrefersReducedMotion } from "@/hooks/useFuturistic";

const CHIPS = [
  { t: "LLMs", x: "2%", y: "24%", depth: 26 },
  { t: "RAG", x: "6%", y: "62%", depth: 18 },
  { t: "Python", x: "86%", y: "18%", depth: 30 },
  { t: "AI Agents", x: "80%", y: "58%", depth: 16 },
];

/**
 * Hero version of the character. Different actions from the footer:
 *  - waits with her arms crossed, then uncrosses and waves hello when the page opens
 *  - head follows the cursor on both sides (the frames are mirrored)
 *  - click: crosses her arms and holds; click again: she waves
 *  - the whole figure tilts in 3D with the cursor and floating chips sit at different depths
 */
export default function HeroCharacter({ ready }: { ready: boolean }) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "300px" });
  const input = useRef(heroInput);
  useEffect(() => () => void (heroEnergy.target = 0), []);
  const [stage, setStage] = useState<"work" | "wave" | "idle">("work");
  const [moved, setMoved] = useState(false);
  const [hover, setHover] = useState(false);

  // pointer-driven 3D tilt
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 70, damping: 16, mass: 0.7 });
  const sy = useSpring(my, { stiffness: 70, damping: 16, mass: 0.7 });
  const rotateY = useTransform(sx, [-1, 1], [-9, 9]);
  const rotateX = useTransform(sy, [-1, 1], [5, -5]);
  const shiftX = useTransform(sx, [-1, 1], [-14, 14]);

  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      setMoved(true);
      mx.set((e.clientX / window.innerWidth - 0.5) * 2);
      my.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced, mx, my]);

  const wave = () => {
    heroInput.wave = true;
    setStage("wave");
    setTimeout(() => setStage("idle"), 3200);
  };

  const message =
    stage === "wave" || hover ? "Hello, I'm Chinnu!" : moved || !ready ? "AI / ML Developer" : "Move your cursor to call me";

  return (
    <motion.div
      ref={ref}
      className="pointer-events-none absolute right-0 z-[1] hidden lg:block"
      style={{
        ["--ch" as string]: "min(80vh, 760px, calc(46vw / 1.038))",
        height: "var(--ch)",
        top: "calc(100vh - var(--ch))",
        aspectRatio: "436 / 420",
        perspective: 900,
        maskImage: "linear-gradient(to bottom, #000 90%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(to bottom, #000 90%, transparent 100%)",
      }}
    >
      {/* glow disc */}
      <div
        aria-hidden
        className="absolute left-[60%] top-[26%] h-[62%] w-[72%] -translate-x-1/2 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(255,195,0,0.28), rgba(77,163,255,0.10) 45%, transparent 68%)", filter: "blur(10px)" }}
      />

      <motion.div className="relative h-full w-full" style={{ rotateX, rotateY, x: shiftX, transformStyle: "preserve-3d" }}>
        {/* floating chips at different depths */}
        {CHIPS.map((c, i) => (
          <motion.span
            key={c.t}
            className="gt-glass absolute z-10 whitespace-nowrap !rounded-full px-3 py-1 text-xs font-semibold text-[#ffd60a]"
            style={{ left: c.x, top: c.y, translateZ: c.depth * 4 }}
            animate={reduced ? undefined : { y: [0, -10, 0] }}
            transition={{ duration: 3.4 + i * 0.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
          >
            {c.t}
          </motion.span>
        ))}

        <div className="absolute left-[6%] top-[4%] z-10 rounded-xl rounded-br-none border border-[#ffc300]/60 bg-[#000814]/90 px-3.5 py-2 text-xs font-medium text-white md:text-sm">
          <motion.span key={message} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="block whitespace-nowrap">
            {message}
          </motion.span>
        </div>

        <HeroSprite input={input} active={inView} reduced={reduced} className="block h-full w-full" />

        <div
          role="button"
          tabIndex={0}
          aria-label="Say hi to Chinnu"
          className="pointer-events-auto absolute inset-y-0 right-[8%] w-[50%] cursor-pointer outline-none"
          onPointerEnter={() => {
            setHover(true);
            heroInput.hover = true;
          }}
          onPointerLeave={() => {
            setHover(false);
            heroInput.hover = false;
          }}
          onClick={wave}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && wave()}
        />
      </motion.div>
    </motion.div>
  );
}

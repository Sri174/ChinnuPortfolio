import { useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { orbitSkills, skillGroups } from "@/data/portfolio";
import { Reveal, SectionHeading } from "@/components/fx";
import { usePrefersReducedMotion } from "@/hooks/useFuturistic";

/** Draggable, auto-rotating 3D tag sphere built with CSS transforms (no extra WebGL context). */
function SkillSphere() {
  const reduced = usePrefersReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const state = useRef({ rx: 0.25, ry: 0, vx: 0, vy: 0.004, dragging: false, lastX: 0, lastY: 0, hover: false, size: 420 });

  const points = useMemo(() => {
    const n = orbitSkills.length;
    return orbitSkills.map((_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / n);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return { x: Math.cos(theta) * Math.sin(phi), y: Math.sin(theta) * Math.sin(phi), z: Math.cos(phi) };
    });
  }, []);

  useEffect(() => {
    let raf = 0;
    const s = state.current;

    const render = () => {
      const wrap = wrapRef.current;
      if (wrap) s.size = wrap.clientWidth;
      const radius = s.size * 0.38;

      if (!s.dragging) {
        s.rx += s.vx;
        s.ry += s.vy;
        s.vx *= 0.95;
        s.vy += ((reduced || s.hover ? 0 : 0.004) - s.vy) * 0.04;
      }

      const cx = Math.cos(s.rx);
      const sx = Math.sin(s.rx);
      const cy = Math.cos(s.ry);
      const sy = Math.sin(s.ry);

      points.forEach((p, i) => {
        const el = itemRefs.current[i];
        if (!el) return;
        // rotate around Y then X
        const x1 = p.x * cy + p.z * sy;
        const z1 = -p.x * sy + p.z * cy;
        const y2 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx;

        const depth = (z2 + 1) / 2; // 0 back .. 1 front
        const scale = 0.65 + depth * 0.55;
        el.style.transform = `translate3d(${x1 * radius}px, ${y2 * radius}px, 0) translate(-50%, -50%) scale(${scale})`;
        el.style.opacity = String(0.25 + depth * 0.75);
        el.style.zIndex = String(Math.round(depth * 100));
        el.style.color = depth > 0.7 ? "#ffd60a" : "#cfe0fa";
      });

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    // Scrolling the page spins the sphere faster (scroll velocity drives rotation).
    let lastY = window.scrollY;
    const onScroll = () => {
      const d = window.scrollY - lastY;
      lastY = window.scrollY;
      if (!reduced && !s.dragging) s.vy += Math.max(-0.05, Math.min(0.05, d * 0.0012));
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [points, reduced]);

  const onDown = (e: ReactPointerEvent) => {
    const s = state.current;
    s.dragging = true;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: ReactPointerEvent) => {
    const s = state.current;
    if (!s.dragging) return;
    const dx = e.clientX - s.lastX;
    const dy = e.clientY - s.lastY;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.ry += dx * 0.008;
    s.rx -= dy * 0.008;
    s.vy = dx * 0.0008;
    s.vx = -dy * 0.0008;
  };
  const onUp = () => {
    state.current.dragging = false;
  };

  return (
    <div
      ref={wrapRef}
      className="relative mx-auto aspect-square w-full max-w-[460px] cursor-grab touch-pan-y select-none active:cursor-grabbing"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerEnter={() => (state.current.hover = true)}
      onPointerLeave={() => (state.current.hover = false)}
      role="img"
      aria-label={`Rotating skill sphere: ${orbitSkills.join(", ")}`}
    >
      <div
        className="absolute inset-[8%] rounded-full"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(0,53,102,0.55) 0%, rgba(0,29,61,0.25) 55%, transparent 72%)",
          boxShadow: "inset 0 0 80px rgba(255,195,0,0.08)",
          border: "1px solid rgba(255,214,10,0.12)",
        }}
      />
      <div className="absolute left-1/2 top-1/2 h-0 w-0">
        {orbitSkills.map((label, i) => (
          <span
            key={label}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className="gt-display absolute left-0 top-0 whitespace-nowrap text-sm font-semibold will-change-transform"
          >
            {label}
          </span>
        ))}
      </div>
      <div className="gt-muted pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 text-xs">
        Drag to rotate
      </div>
    </div>
  );
}

export default function Skills() {
  const categories = Object.keys(skillGroups);
  const [active, setActive] = useState(categories[0]);

  return (
    <section id="skills" className="gt-section">
      <div className="gt-container">
        <SectionHeading eyebrow="04 — Skills">
          A toolkit built for <span className="gt-gold-text">intelligent products.</span>
        </SectionHeading>

        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-8">
          <Reveal>
            <SkillSphere />
          </Reveal>

          <Reveal delay={0.1}>
            <div className="gt-glass p-5 sm:p-7">
              <div className="mb-6 flex flex-wrap gap-2" role="tablist">
                {categories.map((c) => (
                  <button
                    key={c}
                    role="tab"
                    aria-selected={active === c}
                    onClick={() => setActive(c)}
                    className={`gt-chip !px-4 !py-2 !text-sm transition-all ${
                      active === c ? "gt-chip-gold" : "hover:!border-[#ffc300]/60"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="min-h-[14rem]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="flex flex-wrap gap-2.5"
                    role="tabpanel"
                  >
                    {skillGroups[active].map((skill, i) => (
                      <motion.span
                        key={skill}
                        initial={{ opacity: 0, rotateX: -85, y: 12 }}
                        animate={{ opacity: 1, rotateX: 0, y: 0 }}
                        transition={{ delay: i * 0.03, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        className="gt-chip !px-4 !py-2 !text-sm"
                        style={{ whiteSpace: "normal", transformPerspective: 600 }}
                      >
                        {skill}
                      </motion.span>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

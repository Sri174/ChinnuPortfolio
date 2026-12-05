import { useEffect, useRef, useState } from "react";
import type { MotionValue } from "framer-motion";
import { motion, useSpring, useTransform } from "framer-motion";
import { BadgeCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { certifications } from "@/data/portfolio";
import type { Certification } from "@/data/portfolio";
import { SectionHeading } from "@/components/fx";
import { useIsMobile, usePrefersReducedMotion } from "@/hooks/useFuturistic";

function CertCard({
  cert,
  index,
  total,
  pos,
  width,
  spread,
  onFocus,
}: {
  cert: Certification;
  index: number;
  total: number;
  pos: MotionValue<number>;
  width: number;
  spread: number;
  onFocus: (offset: number) => void;
}) {
  // Signed distance from the centre slot, wrapped so the deck loops forever.
  const offset = useTransform(pos, (p) => {
    let o = (((index - p) % total) + total) % total;
    if (o > total / 2) o -= total;
    return o;
  });
  const x = useTransform(offset, (o) => o * spread);
  const z = useTransform(offset, (o) => -Math.abs(o) * 170);
  const rotateY = useTransform(offset, (o) => Math.max(-58, Math.min(58, -o * 36)));
  const scale = useTransform(offset, (o) => 1 - Math.min(Math.abs(o), 3) * 0.07);
  const opacity = useTransform(offset, (o) => Math.max(0, 1 - Math.abs(o) * 0.26));
  const glow = useTransform(offset, (o) => Math.max(0, 1 - Math.abs(o) * 2));
  const zIndex = useTransform(offset, (o) => 100 - Math.round(Math.abs(o) * 10));

  return (
    <motion.div
      onClick={() => onFocus(Math.round(offset.get()))}
      className="absolute left-1/2 top-0 cursor-pointer"
      style={{ width, marginLeft: -width / 2, x, z, rotateY, scale, opacity, zIndex, transformStyle: "preserve-3d" }}
    >
      <div className="gt-glass relative flex h-[17rem] flex-col overflow-hidden p-6">
        {/* spotlight on the focused card */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            opacity: glow,
            boxShadow: "inset 0 0 0 1px rgba(255,214,10,0.75), 0 0 70px -12px rgba(255,195,0,0.5)",
            background: "radial-gradient(circle at 20% 0%, rgba(255,214,10,0.16), transparent 55%)",
          }}
        />
        <div className="relative flex items-start justify-between">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-xl text-[#000814]"
            style={{ background: "linear-gradient(120deg,#ffd60a,#ffc300)" }}
          >
            <BadgeCheck className="h-6 w-6" />
          </div>
          <span className="gt-display text-4xl font-bold text-[#ffc300]/25">{String(index + 1).padStart(2, "0")}</span>
        </div>

        <h3 className="relative mt-5 text-lg font-semibold leading-snug text-white">{cert.title}</h3>
        <span className="gt-chip relative mt-3 w-fit">{cert.issuer}</span>

        <div className="relative mt-auto flex items-center gap-2 pt-4 text-xs font-medium text-[#ffd60a]">
          <span className="gt-dot !h-2 !w-2" /> Verified credential
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-[3px]"
          style={{ background: "linear-gradient(90deg,transparent,#ffc300,transparent)" }}
        />
      </div>
    </motion.div>
  );
}

export default function Certifications() {
  const mobile = useIsMobile();
  const reduced = usePrefersReducedMotion();
  const total = certifications.length;
  const width = mobile ? 250 : 340;
  const spread = mobile ? 150 : 270;

  const [target, setTarget] = useState(0);
  const pos = useSpring(0, { stiffness: 80, damping: 17, mass: 0.9 });
  const hovering = useRef(false);

  useEffect(() => {
    pos.set(target);
  }, [target, pos]);

  // Auto-advance, paused while the visitor hovers.
  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => {
      if (!hovering.current) setTarget((t) => t + 1);
    }, 3200);
    return () => clearInterval(id);
  }, [reduced]);

  const active = ((target % total) + total) % total;
  const go = (delta: number) => setTarget((t) => t + delta);
  const goTo = (i: number) => {
    let d = i - active;
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
    go(d);
  };

  return (
    <section id="certifications" className="gt-section !pb-16 md:!pb-20">
      <div className="gt-container">
        <SectionHeading eyebrow="05 — Certifications">
          Credentials that <span className="gt-gold-text">back it up.</span>
        </SectionHeading>

        <div
          className="relative mx-auto h-[19rem]"
          style={{ perspective: 1400 }}
          onPointerEnter={() => (hovering.current = true)}
          onPointerLeave={() => (hovering.current = false)}
        >
          {certifications.map((cert, i) => (
            <CertCard
              key={cert.title}
              cert={cert}
              index={i}
              total={total}
              pos={pos}
              width={width}
              spread={spread}
              onFocus={go}
            />
          ))}
        </div>

        <div className="mt-6 flex items-center justify-center gap-5">
          <button
            onClick={() => go(-1)}
            aria-label="Previous certification"
            className="gt-glass flex h-11 w-11 items-center justify-center !rounded-full text-[#ffd60a] hover:!border-[#ffc300]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            {certifications.map((c, i) => (
              <button
                key={c.title}
                onClick={() => goTo(i)}
                aria-label={`Show ${c.title}`}
                aria-current={i === active}
                className="h-2 rounded-full transition-all duration-300"
                style={{
                  width: i === active ? 28 : 8,
                  background: i === active ? "#ffc300" : "rgba(157,180,211,0.35)",
                }}
              />
            ))}
          </div>
          <button
            onClick={() => go(1)}
            aria-label="Next certification"
            className="gt-glass flex h-11 w-11 items-center justify-center !rounded-full text-[#ffd60a] hover:!border-[#ffc300]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}

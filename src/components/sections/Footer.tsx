import { openResume } from "@/lib/resume";
import { useEffect, useRef, useState } from "react";
import { ArrowDownRight } from "lucide-react";
import { motion, useInView } from "framer-motion";
import { profile } from "@/data/portfolio";
import CharacterSprite from "@/components/CharacterSprite";
import type { CharInput } from "@/components/CharacterSprite";
import { usePrefersReducedMotion } from "@/hooks/useFuturistic";

const links = [
  { label: "Learn more", title: "About me", id: "about" },
  { label: "Explore my", title: "Projects", id: "projects" },
  { label: "View my", title: "Resume", resume: true },
];

export default function Footer() {
  const reduced = usePrefersReducedMotion();
  const charRef = useRef<HTMLDivElement>(null);
  const inView = useInView(charRef, { margin: "400px" });
  const input = useRef<CharInput>({ hold: false, wave: false });
  const [hover, setHover] = useState(false);
  const [waved, setWaved] = useState(false);

  useEffect(() => {
    if (!waved) return;
    const t = setTimeout(() => setWaved(false), 3200);
    return () => clearTimeout(t);
  }, [waved]);

  const wave = () => {
    input.current.wave = true;
    setWaved(true);
  };
  const setHov = (v: boolean) => {
    input.current.hold = v;
    setHover(v);
  };
  const message = waved ? "Nice to meet you!" : hover ? "Open to AI/ML roles" : "Hi, I'm Chinnu!";

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <footer
      className="relative mt-16 md:mt-24"
      style={{ background: "linear-gradient(180deg,#001D3D 0%,#000814 100%)" }}
    >
      <div
        className="absolute inset-x-0 top-0 h-px"
        style={{ background: "linear-gradient(90deg,transparent,rgba(255,195,0,0.7),transparent)", boxShadow: "0 0 16px rgba(255,195,0,0.4)" }}
      />

      <div className="relative mx-auto max-w-6xl px-6 md:px-10">
        {/* links */}
        <div className="flex flex-col gap-5 py-7 pr-[8.5rem] sm:flex-row sm:gap-12 md:gap-20 md:pr-[19rem]">
          {links.map((l) => {
            const inner = (
              <>
                <span className="gt-muted block text-xs">{l.label}</span>
                <span className="mt-1 flex items-center gap-2 text-xl font-bold text-white transition-colors group-hover:text-[#ffc300] md:text-2xl">
                  {l.title}
                  <ArrowDownRight className="h-6 w-6 -rotate-90 text-[#ffc300]/50 transition-transform duration-300 group-hover:rotate-0 group-hover:text-[#ffc300]" />
                </span>
              </>
            );
            return (
              <button
                key={l.title}
                type="button"
                onClick={() => (l.resume ? openResume() : go(l.id!))}
                className="group block text-left"
              >
                {inner}
              </button>
            );
          })}
        </div>

        <p className="gt-muted border-t border-white/10 py-4 text-xs md:text-sm" style={{ letterSpacing: "0.08em" }}>
          © {new Date().getFullYear()} <span className="text-[#ffc300]">{profile.name}.</span>
        </p>

        {/* character: follows the cursor, crosses her arms on hover, waves on click */}
        <motion.div
          ref={charRef}
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute bottom-0 right-0 aspect-[531/460] w-[15rem] md:right-4 md:w-[28.5rem]"
        >
          <div className="absolute left-[8%] top-[6%] z-10 rounded-xl rounded-br-none border border-[#ffc300]/60 bg-[#000814]/90 px-3 py-1.5 text-[11px] font-medium text-white md:text-xs">
            <motion.span key={message} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="block whitespace-nowrap">
              {message}
            </motion.span>
          </div>

          <CharacterSprite
            name="footer"
            input={input}
            active={inView}
            reduced={reduced}
            noGaze
            className="block h-full w-full"
          />

          <div className="pointer-events-none absolute bottom-2 left-[63%] z-10 hidden -translate-x-1/2 text-center md:block">
            <p className="text-[11px] font-semibold text-white">{profile.name}</p>
            <p className="text-[10px] text-[#ffc300]">AI / ML Developer</p>
          </div>

          <div
            role="button"
            tabIndex={0}
            aria-label="Cross her arms on hover, wave on click"
            className="pointer-events-auto absolute inset-y-0 right-[6%] w-[52%] cursor-pointer outline-none"
            onPointerEnter={() => setHov(true)}
            onPointerLeave={() => setHov(false)}
            onFocus={() => setHov(true)}
            onBlur={() => setHov(false)}
            onClick={wave}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && wave()}
          />
        </motion.div>
      </div>
    </footer>
  );
}

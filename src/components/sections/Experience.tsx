import { useRef, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Briefcase, ChevronDown } from "lucide-react";
import { experiences } from "@/data/portfolio";
import { Reveal, SectionHeading } from "@/components/fx";

function ExperienceCard({ exp, index }: { exp: (typeof experiences)[number]; index: number }) {
  const lines = exp.description.split("\n").filter(Boolean);
  const isList = lines.length > 1;
  const [open, setOpen] = useState(false);
  const visible = isList && !open ? lines.slice(0, 3) : lines;
  const left = index % 2 === 0;

  return (
    <div className="relative grid md:grid-cols-2 md:gap-16">
      {/* node on the line */}
      <div className="absolute left-[11px] top-8 z-10 md:left-1/2 md:-translate-x-1/2">
        <span className="gt-dot" />
      </div>

      <div className={`pl-12 md:pl-0 ${left ? "md:col-start-1 md:pr-4" : "md:col-start-2 md:pl-4"}`}>
        <Reveal variant={left ? "left" : "right"}>
          <div className="gt-glass gt-glass-hover p-6 md:p-7">
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <span className="gt-chip gt-chip-gold">{exp.period}</span>
              <Briefcase className="h-4 w-4 text-[#ffc300]" />
            </div>
            <h3 className="text-xl font-semibold text-white md:text-2xl">{exp.role}</h3>
            <p className="mt-1 font-medium text-[#ffd60a]">{exp.company}</p>

            {isList ? (
              <ul className="mt-4 space-y-2.5">
                {visible.map((l) => (
                  <li key={l} className="gt-muted flex gap-3 text-sm leading-relaxed">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ffc300]" />
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="gt-muted mt-4 text-sm leading-relaxed">{exp.description}</p>
            )}

            {isList && lines.length > 3 && (
              <button
                onClick={() => setOpen((v) => !v)}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#ffc300] hover:text-[#ffd60a]"
                aria-expanded={open}
              >
                {open ? "Show less" : `Show ${lines.length - 3} more`}
                <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
              </button>
            )}
          </div>
        </Reveal>
      </div>
    </div>
  );
}

export default function Experience() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 28 });

  return (
    <section id="experience" className="gt-section">
      <div className="gt-container">
        <SectionHeading eyebrow="02 — Experience">
          The journey <span className="gt-gold-text">so far.</span>
        </SectionHeading>

        <div ref={ref} className="relative">
          {/* base line + progress line */}
          <div className="absolute bottom-0 left-4 top-0 w-px bg-[#003566] md:left-1/2" />
          <motion.div
            className="absolute bottom-0 left-4 top-0 w-px origin-top md:left-1/2"
            style={{ scaleY, background: "linear-gradient(#ffd60a,#ffc300,#4da3ff)", boxShadow: "0 0 14px #ffc300" }}
          />
          <div className="space-y-12 md:space-y-16">
            {experiences.map((exp, i) => (
              <ExperienceCard key={exp.role + exp.period} exp={exp} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

import { useRef, useState } from "react";
import { useInView } from "framer-motion";
import { Award, Brain, Code2, Rocket } from "lucide-react";
import { certifications, profile, projects, skillGroups } from "@/data/portfolio";
import AboutSprite from "@/components/AboutSprite";
import type { AboutInput } from "@/components/AboutSprite";
import { usePrefersReducedMotion } from "@/hooks/useFuturistic";
import { Counter, Reveal, ScrollWords, SectionHeading, TiltCard } from "@/components/fx";

const uniqueSkills = new Set(
  Object.entries(skillGroups)
    .filter(([k]) => k !== "Soft Skills")
    .flatMap(([, v]) => v),
).size;

const pillars = [
  { Icon: Brain, title: "Applied AI", text: "LLMs, RAG and ML models that solve real business problems." },
  { Icon: Code2, title: "Full Stack", text: "React frontends and FastAPI backends, built to scale." },
  { Icon: Rocket, title: "Ships fast", text: "From idea to deployed product with clean, maintainable code." },
];

export default function About() {
  const photoRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const inView = useInView(photoRef, { margin: "200px" });
  const walkOn = useInView(photoRef, { amount: 0.4, once: true });
  const input = useRef<AboutInput>({ hold: false });
  const [hover, setHover] = useState(false);
  const setHold = (v: boolean) => {
    input.current.hold = v;
    setHover(v);
  };

  const stats = [
    { n: projects.length, s: "+", l: "Projects built" },
    { n: certifications.length, s: "", l: "Certifications" },
    { n: uniqueSkills, s: "+", l: "Technologies" },
  ];

  return (
    <section id="about" className="gt-section [--about-h:30rem] sm:[--about-h:38rem] overflow-x-clip">
      <div className="gt-container">
        <SectionHeading eyebrow="01 — About">
          Engineering intelligence,
          <br />
          <span className="gt-gold-text">one product at a time.</span>
        </SectionHeading>

        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-20">
          <div
            ref={photoRef}
            className="relative mx-auto h-[30rem] w-full max-w-sm sm:h-[38rem] lg:mx-0"
          >
            {/* soft light behind her */}
            <div
              aria-hidden
              className="absolute left-1/2 top-[18%] h-[62%] w-[88%] -translate-x-1/2 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(77,163,255,0.16), rgba(255,195,0,0.06) 50%, transparent 70%)", filter: "blur(14px)" }}
            />
            {/* the stage is wider than the column so she can walk in from the left */}
            <div
              className="pointer-events-none absolute bottom-0 h-full"
              style={{
                width: "calc(var(--about-h) * 640 / 542)",
                left: "calc(50% - var(--about-h) * 0.9317)",
                opacity: walkOn ? 1 : 0,
                maskImage: "linear-gradient(to bottom, #000 88%, transparent 100%)",
                WebkitMaskImage: "linear-gradient(to bottom, #000 88%, transparent 100%)",
              }}
            >
              <AboutSprite input={input} active={inView && walkOn} reduced={reduced} />
            </div>
            <div
              role="button"
              tabIndex={0}
              aria-pressed={hover}
              aria-label="Cross her arms"
              className="absolute inset-y-0 left-[18%] w-[64%] cursor-pointer outline-none"
              onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setHold(false)}
              onClick={(e) => (e as unknown as PointerEvent).pointerType !== "mouse" && setHold(!input.current.hold)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setHold(!input.current.hold)}
            />
            <div className="gt-glass pointer-events-none absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap px-4 py-3">
              <span className="gt-dot" />
              <div>
                <div className="gt-display text-sm font-semibold text-white">AI &amp; ML Developer</div>
                <div className="gt-muted text-xs">Reno Infomatics</div>
              </div>
            </div>
          </div>

          <div>
            <ScrollWords
              text={profile.about}
              className="gt-display text-xl font-medium leading-relaxed sm:text-2xl"
            />

            <Reveal delay={0.15} className="mt-8">
              <div className="gt-glass gt-glass-hover relative overflow-hidden p-6">
                <Award className="absolute right-5 top-5 h-16 w-16 text-[#ffc300]/10" />
                <div className="gt-eyebrow mb-3 !tracking-[0.2em]">Achievement</div>
                <p className="relative leading-relaxed text-[#dbe8ff]">
                  Kalam World Records holder (June 2024) for a{" "}
                  <strong className="text-[#ffd60a]">24-hour non-stop programming codeathon</strong>,
                  &quot;Coderush&quot;, organised by Suguna Innovation Institute and certified under ISO
                  9001:2015.
                </p>
              </div>
            </Reveal>

            <div className="mt-8 grid grid-cols-3 gap-4">
              {stats.map((s, i) => (
                <Reveal key={s.l} delay={0.2 + i * 0.08}>
                  <div className="gt-glass px-3 py-5 text-center">
                    <div className="gt-display gt-gold-text text-3xl font-bold md:text-4xl">
                      <Counter to={s.n} suffix={s.s} />
                    </div>
                    <div className="gt-muted mt-1 text-xs">{s.l}</div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-20 grid gap-5 md:grid-cols-3">
          {pillars.map(({ Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.12} variant="flip">
              <TiltCard className="gt-glass gt-glass-hover h-full p-7">
                <div
                  className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl text-[#000814]"
                  style={{ background: "linear-gradient(120deg,#ffd60a,#ffc300)" }}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold text-white">{title}</h3>
                <p className="gt-muted mt-2 text-sm leading-relaxed">{text}</p>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

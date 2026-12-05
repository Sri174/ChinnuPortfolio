import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ExternalLink, Github, Sparkles, X } from "lucide-react";
import { projects } from "@/data/portfolio";
import type { Project } from "@/data/portfolio";
import { Reveal, TiltCard } from "@/components/fx";
import { useIsMobile } from "@/hooks/useFuturistic";

function Cover({ project, className = "" }: { project: Project; className?: string }) {
  if (project.image) {
    return (
      <img
        src={project.image}
        alt={`${project.title} preview`}
        loading="lazy"
        className={`h-full w-full object-cover object-top ${className}`}
      />
    );
  }
  return (
    <div
      className={`flex h-full w-full items-center justify-center ${className}`}
      style={{ background: "linear-gradient(135deg,#003566 0%,#001d3d 55%,#000814 100%)" }}
    >
      <span className="gt-display gt-gold-text text-5xl font-bold opacity-90">
        {project.title
          .split(" ")
          .map((w) => w[0])
          .join("")
          .slice(0, 3)}
      </span>
    </div>
  );
}

function ProjectCard({ project, onOpen, flag }: { project: Project; onOpen: () => void; flag: boolean }) {
  return (
    <TiltCard
      onClick={onOpen}
      className="gt-glass gt-glass-hover flex cursor-pointer flex-col overflow-hidden"
    >
      <div className="relative h-48 shrink-0 overflow-hidden">
        <Cover project={project} className="transition-transform duration-700 hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#000814]/70 to-transparent" />
        {flag && (
          <span className="gt-chip gt-chip-gold absolute left-4 top-4 gap-1">
            <Sparkles className="h-3 w-3" /> Flagship
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <span className="gt-eyebrow !text-[10px] !tracking-[0.2em]">{project.category}</span>
        <h3 className="mt-2 text-xl font-semibold text-white md:text-2xl">{project.title}</h3>
        <p className="gt-muted gt-line-clamp-3 mt-3 text-sm leading-relaxed">{project.description}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {project.technologies.slice(0, 4).map((t) => (
            <span key={t} className="gt-chip">
              {t}
            </span>
          ))}
          {project.technologies.length > 4 && <span className="gt-chip">+{project.technologies.length - 4}</span>}
        </div>
        <span className="mt-auto pt-6 text-sm font-semibold text-[#ffc300]">View details →</span>
      </div>
    </TiltCard>
  );
}

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <div className="absolute inset-0 bg-[#000814]/80 backdrop-blur-md" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
        className="gt-glass relative max-h-[92vh] w-full max-w-4xl overflow-y-auto !bg-[#001228]/95"
      >
        <button
          onClick={onClose}
          aria-label="Close project details"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#000814]/80 text-white hover:text-[#ffd60a]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="h-56 sm:h-72">
          <Cover project={project} />
        </div>

        <div className="p-6 sm:p-9">
          <span className="gt-eyebrow !text-[10px]">{project.category}</span>
          <h3 className="mt-2 text-3xl font-bold text-white">{project.title}</h3>
          <p className="gt-muted mt-4 leading-relaxed">{project.description}</p>

          {project.highlights && (
            <ul className="mt-6 space-y-3">
              {project.highlights.map((h) => (
                <li key={h} className="flex gap-3 text-sm leading-relaxed text-[#dbe8ff]">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ffc300]" />
                  {h}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            {project.technologies.map((t) => (
              <span key={t} className="gt-chip">
                {t}
              </span>
            ))}
          </div>

          {project.screenshots && (
            <div className="gt-hide-scroll mt-8 flex snap-x gap-4 overflow-x-auto pb-2">
              {project.screenshots.map((s) => (
                <figure key={s.image} className="w-[85%] shrink-0 snap-center sm:w-[60%]">
                  <img
                    src={s.image}
                    alt={s.caption}
                    loading="lazy"
                    className="aspect-video w-full rounded-xl border border-[#ffc300]/15 object-cover object-top"
                  />
                  <figcaption className="gt-muted mt-2 text-xs">{s.caption}</figcaption>
                </figure>
              ))}
            </div>
          )}

          {(project.liveUrl || project.githubUrl) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {project.liveUrl && (
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="gt-btn gt-btn-primary">
                  Live Demo <ExternalLink className="h-4 w-4" />
                </a>
              )}
              {project.githubUrl && (
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="gt-btn gt-btn-ghost">
                  <Github className="h-4 w-4" /> Source Code
                </a>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Projects() {
  const desktop = !useIsMobile(1024);
  const [selected, setSelected] = useState<Project | null>(null);
  const [dist, setDist] = useState(0);
  const distRef = useRef(0);
  const outerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  // How far the track has to travel sideways while the section is pinned.
  useEffect(() => {
    if (!desktop) return;
    const measure = () => {
      const t = trackRef.current;
      if (!t) return;
      const d = Math.max(0, t.scrollWidth - window.innerWidth + 48);
      distRef.current = d;
      setDist(d);
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
    };
  }, [desktop]);

  const { scrollYProgress } = useScroll(desktop ? { target: outerRef, offset: ["start start", "end end"] } : {});
  const x = useTransform(scrollYProgress, (v) => -v * distRef.current);

  const cards = projects.map((p, i) => (
    <div key={p.id} className="w-[85vw] max-w-sm shrink-0 snap-center lg:w-[24rem] lg:max-w-none">
      <ProjectCard project={p} flag={i === 0} onOpen={() => setSelected(p)} />
    </div>
  ));

  const heading = (
    <Reveal className="mb-8">
      <span className="gt-eyebrow">03 — Projects</span>
      <h2 className="gt-title">
        Selected work that <span className="gt-gold-text">ships.</span>
      </h2>
    </Reveal>
  );

  return (
    <section id="projects" className="relative">
      {desktop ? (
        // Desktop: the section pins to the screen and vertical scrolling slides the cards sideways.
        <div ref={outerRef} style={{ height: `calc(100vh + ${dist}px)` }}>
          <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-20">
            <div className="gt-container w-full px-5 md:px-8">{heading}</div>
            <motion.div
              ref={trackRef}
              style={{ x, paddingLeft: "max(1.25rem, calc((100vw - 76rem) / 2 + 2rem))" }}
              className="flex w-max gap-8 pr-16"
            >
              {cards}
            </motion.div>
            <div className="gt-container mt-8 flex w-full items-center gap-4 px-5 md:px-8">
              <div className="h-[3px] flex-1 overflow-hidden rounded bg-[#003566]/70">
                <motion.div
                  className="h-full origin-left"
                  style={{ scaleX: scrollYProgress, background: "linear-gradient(90deg,#ffc300,#ffd60a)" }}
                />
              </div>
              <span className="gt-muted text-xs uppercase tracking-[0.25em]">Scroll to explore</span>
            </div>
          </div>
        </div>
      ) : (
        // Tablet / phone: a swipeable strip, no scroll-jacking.
        <div className="gt-section">
          <div className="gt-container">{heading}</div>
          <div className="gt-hide-scroll flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4">{cards}</div>
          <p className="gt-muted mt-4 text-center text-xs uppercase tracking-[0.25em]">Swipe to explore</p>
        </div>
      )}

      <AnimatePresence>
        {selected && <ProjectModal project={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </section>
  );
}

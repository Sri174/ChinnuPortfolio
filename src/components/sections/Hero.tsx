import { openResume } from "@/lib/resume";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Eye, Github, Linkedin, Mail, Twitter } from "lucide-react";
import { certifications, profile, projects } from "@/data/portfolio";
import { Counter, Magnetic } from "@/components/fx";

function useTypewriter(words: string[], type = 85, erase = 40, hold = 1600) {
  const [text, setText] = useState("");
  const [wordIdx, setWordIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[wordIdx % words.length];
    let delay = deleting ? erase : type;
    if (!deleting && text === word) delay = hold;
    const id = setTimeout(() => {
      if (!deleting && text === word) setDeleting(true);
      else if (deleting && text === "") {
        setDeleting(false);
        setWordIdx((i) => (i + 1) % words.length);
      } else {
        setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1));
      }
    }, delay);
    return () => clearTimeout(id);
  }, [text, deleting, wordIdx, words, type, erase, hold]);

  return text;
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};
const item = {
  hidden: { opacity: 0, y: 34 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] as const } },
};

export default function Hero({ ready }: { ready: boolean }) {
  const role = useTypewriter(profile.roles);
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const fadeOut = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const liftUp = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const [first, ...rest] = profile.name.split(" ");

  const socials = [
    { href: profile.githubUrl, label: "GitHub", Icon: Github },
    { href: profile.linkedinUrl, label: "LinkedIn", Icon: Linkedin },
    { href: profile.twitterUrl, label: "Twitter", Icon: Twitter },
    { href: `mailto:${profile.email}`, label: "Email", Icon: Mail },
  ];

  return (
    <section ref={sectionRef} id="hero" className="relative flex min-h-screen items-center px-5 pb-24 pt-32 md:px-8">
      <motion.div style={{ opacity: fadeOut, y: liftUp }} className="gt-container relative z-10 w-full">
        <motion.div
          variants={container}
          initial="hidden"
          animate={ready ? "show" : "hidden"}
          className="max-w-2xl"
        >
          <motion.div variants={item} className="gt-glass mb-7 inline-flex items-center gap-3 !rounded-full px-4 py-2">
            <span className="gt-dot" />
            <span className="text-xs font-medium tracking-wide text-[#cfe0fa] sm:text-sm">
              Open to AI / ML &amp; Full Stack opportunities
            </span>
          </motion.div>

          <motion.p variants={item} className="gt-muted mb-3 text-base sm:text-lg">
            Hi, I&apos;m
          </motion.p>

          <motion.h1
            variants={item}
            className="text-[clamp(2.6rem,9vw,6rem)] font-bold leading-[0.95]"
          >
            <span className="block text-white">{first}</span>
            <span className="gt-gold-text block">{rest.join(" ")}</span>
          </motion.h1>

          <motion.div
            variants={item}
            className="gt-display mt-6 flex h-10 items-center text-xl font-medium text-[#eaf2ff] sm:text-3xl"
            aria-label={`${profile.roles.join(", ")}`}
          >
            <span className="text-[#ffc300]">&gt;&nbsp;</span>
            <span>{role}</span>
            <span className="ml-1 inline-block h-6 w-[3px] animate-pulse bg-[#ffc300] sm:h-8" />
          </motion.div>

          <motion.p variants={item} className="gt-muted mt-6 max-w-xl text-base leading-relaxed sm:text-lg">
            {profile.title} building enterprise-grade AI: LLM assistants, RAG pipelines, document
            intelligence and full-stack products that ship to real users.
          </motion.p>

          <motion.div variants={item} className="mt-9 flex flex-wrap items-center gap-4">
            <Magnetic>
              <button
                onClick={() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })}
                className="gt-btn gt-btn-primary"
              >
                View My Work <ArrowDown className="h-4 w-4" />
              </button>
            </Magnetic>
            <Magnetic>
              <button type="button" onClick={openResume} className="gt-btn gt-btn-ghost">
                <Eye className="h-4 w-4" /> View Resume
              </button>
            </Magnetic>
          </motion.div>

          <motion.div variants={item} className="mt-9 flex items-center gap-3">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith("mailto") ? undefined : "_blank"}
                rel="noopener noreferrer"
                aria-label={label}
                className="gt-glass flex h-11 w-11 items-center justify-center !rounded-full text-[#cfe0fa] transition-all hover:-translate-y-1 hover:text-[#ffd60a] hover:!border-[#ffc300]/60"
              >
                <Icon className="h-[18px] w-[18px]" />
              </a>
            ))}
          </motion.div>
        </motion.div>

        {/* quick stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 1.1, duration: 0.9 }}
          className="mt-14 grid max-w-xl grid-cols-3 gap-4"
        >
          {[
            { n: projects.length, s: "+", l: "Projects" },
            { n: certifications.length, s: "", l: "Certifications" },
            { n: 24, s: "h", l: "Record Codeathon" },
          ].map((s) => (
            <div key={s.l} className="gt-glass px-4 py-4 text-center">
              <div className="gt-display gt-gold-text text-2xl font-bold sm:text-3xl">
                <Counter to={s.n} suffix={s.s} />
              </div>
              <div className="gt-muted mt-1 text-[11px] uppercase tracking-wider">{s.l}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      <motion.div
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[#9db4d3] md:flex"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <span className="text-[10px] uppercase tracking-[0.3em]">Scroll</span>
        <span className="h-9 w-[1px] bg-gradient-to-b from-[#ffc300] to-transparent" />
      </motion.div>
    </section>
  );
}

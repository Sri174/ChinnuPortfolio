import { useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Eye, Menu, X } from "lucide-react";
import { openResume } from "@/lib/resume";
import { navItems } from "@/data/portfolio";

export default function Navbar({ active }: { active: string }) {
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });

  const go = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <motion.div
        className="fixed left-0 right-0 top-0 z-[60] h-[3px] origin-left"
        style={{ scaleX: progress, background: "linear-gradient(90deg,#ffc300,#ffd60a,#4da3ff)" }}
      />
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="fixed left-0 right-0 top-4 z-50 flex justify-center px-4"
      >
        <nav
          className="gt-glass flex w-full max-w-4xl items-center justify-between gap-2 !rounded-full px-3 py-2 md:px-4"
          aria-label="Primary"
        >
          <button
            onClick={() => go("hero")}
            className="gt-display flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-[#000814]"
            style={{ background: "linear-gradient(120deg,#ffd60a,#ffc300)" }}
            aria-label="Go to top"
          >
            VM
          </button>

          <ul className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => go(item.id)}
                  className={`relative rounded-full px-3.5 py-2 text-sm transition-colors ${
                    active === item.id ? "text-[#000814]" : "text-[#cfe0fa] hover:text-[#ffd60a]"
                  }`}
                >
                  {active === item.id && (
                    <motion.span
                      layoutId="gt-nav-pill"
                      className="absolute inset-0 rounded-full"
                      style={{ background: "linear-gradient(120deg,#ffd60a,#ffc300)" }}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10 font-medium">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <button type="button" onClick={openResume} className="gt-btn gt-btn-ghost hidden !px-4 !py-2 text-sm sm:inline-flex">
              <Eye className="h-4 w-4" /> Resume
            </button>
            <button
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#ffd60a] md:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="gt-glass fixed left-4 right-4 top-[4.9rem] z-50 p-3 md:hidden"
          >
            <ul className="grid gap-1">
              {navItems.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => go(item.id)}
                    className={`w-full rounded-xl px-4 py-3 text-left font-medium ${
                      active === item.id ? "bg-[#ffc300] text-[#000814]" : "text-[#e3eeff]"
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    openResume();
                  }}
                  className="block w-full rounded-xl px-4 py-3 text-left font-medium text-[#ffd60a]"
                >
                  View Resume
                </button>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

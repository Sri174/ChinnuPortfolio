import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import "@/styles/futuristic.css";
import { navItems } from "@/data/portfolio";
import { useActiveSection, useIsMobile, usePrefersReducedMotion, useSceneInput } from "@/hooks/useFuturistic";
import Loader from "@/components/Loader";
import ResumeModal from "@/components/ResumeModal";
import Navbar from "@/components/Navbar";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Experience from "@/components/sections/Experience";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import Certifications from "@/components/sections/Certifications";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";

// The 3D scene (three.js) is loaded lazily so the first paint stays fast.
const Scene = lazy(() => import("@/components/three/Scene"));

const sectionIds = navItems.map((n) => n.id);

export default function Portfolio() {
  const [loaded, setLoaded] = useState(false);
  const { section, pointer } = useSceneInput(sectionIds);
  const mobile = useIsMobile();
  const reducedMotion = usePrefersReducedMotion();
  const active = useActiveSection(sectionIds);
  const glowRef = useRef<HTMLDivElement>(null);

  // Hold the page still while the intro loader plays.
  useEffect(() => {
    document.body.style.overflow = loaded ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [loaded]);

  // Soft golden light that follows the cursor (devices with a real pointer only).
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = glowRef.current;
    if (!el) return;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let tx = x;
    let ty = y;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    const tick = () => {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="gt-root">
      <div className="gt-bg-gradient" />
      <div className="gt-grid" />

      <Suspense fallback={null}>
        <Scene section={section} pointer={pointer} mobile={mobile} reducedMotion={reducedMotion} />
      </Suspense>

      <div ref={glowRef} className="gt-cursor hidden md:block" aria-hidden />

      <AnimatePresence>{!loaded && <Loader onDone={() => setLoaded(true)} />}</AnimatePresence>

      <Navbar active={active} />

      <main className="gt-content">
        <Hero ready={loaded} />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Certifications />
        <Contact />
        <Footer />
      </main>
      <ResumeModal />
    </div>
  );
}

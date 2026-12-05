import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function Loader({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const duration = 1700;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else setTimeout(onDone, 250);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
      style={{ background: "#000814" }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="relative mb-10 h-24 w-24">
        <motion.div
          className="absolute inset-0 rounded-full border border-[#ffc300]/60"
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          style={{ borderTopColor: "transparent" }}
        />
        <motion.div
          className="absolute inset-3 rounded-full border border-[#4da3ff]/60"
          animate={{ rotate: -360 }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
          style={{ borderBottomColor: "transparent" }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-xl font-bold text-[#ffd60a] gt-display">
          VM
        </div>
      </div>
      <div className="gt-display text-sm tracking-[0.4em] text-[#9db4d3]">LOADING MODEL</div>
      <div className="mt-5 h-[2px] w-56 overflow-hidden rounded bg-[#003566]/60">
        <div
          className="h-full"
          style={{ width: `${progress}%`, background: "linear-gradient(90deg,#ffc300,#ffd60a)" }}
        />
      </div>
      <div className="mt-3 font-mono text-xs text-[#ffc300]">{progress}%</div>
    </motion.div>
  );
}

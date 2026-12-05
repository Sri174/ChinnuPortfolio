import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, X } from "lucide-react";
import { profile } from "@/data/portfolio";
import { RESUME_EVENT } from "@/lib/resume";

/** Pop-up that shows the resume inline (view only, no download). */
export default function ResumeModal() {
  const [open, setOpen] = useState(false);
  const src = encodeURI(profile.resumeUrl);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(RESUME_EVENT, show);
    return () => window.removeEventListener(RESUME_EVENT, show);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-[#000814]/80 p-3 backdrop-blur-md sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Resume"
        >
          <motion.div
            className="flex h-full max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#ffc300]/40 bg-[#001d3d] shadow-[0_30px_90px_rgba(0,0,0,0.6),0_0_40px_rgba(255,195,0,0.12)]"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white sm:text-base">{profile.name}</p>
                <p className="text-xs text-[#ffd60a]">Resume</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={src}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-white/85 transition-colors hover:border-[#ffc300]/60 hover:text-[#ffd60a]"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Open in new tab</span>
                </a>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setOpen(false)}
                  aria-label="Close resume"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ffc300] text-[#000814] transition-transform hover:scale-105"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 bg-[#e9edf2]">
              <iframe title="Resume" src={`${src}#toolbar=0&navpanes=0&view=FitH`} className="block h-full w-full border-0" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const DURATION_MS = 1100;

/**
 * Brief first-visit loader (once per session): name, role and a progress bar,
 * then the curtain splits. Rendered on the server so there's no flash of content;
 * the inline head script sets html[data-uplink] for repeat visits / reduced motion,
 * which hides it via CSS before paint. Click, tap or any key skips it.
 */
export default function BootSequence() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const root = document.documentElement;
    const seen =
      root.dataset.uplink ||
      sessionStorage.getItem("uplink") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen) {
      const t = setTimeout(() => setShow(false), 0);
      return () => clearTimeout(t);
    }
    sessionStorage.setItem("uplink", "1");
    root.style.overflow = "hidden";

    const done = setTimeout(() => setShow(false), DURATION_MS);
    const skip = () => setShow(false);
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      clearTimeout(done);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, []);

  useEffect(() => {
    if (!show) document.documentElement.style.overflow = "";
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="boot"
          id="boot"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050304] text-[#f6f0ef]"
          exit={{ clipPath: "inset(50% 0 50% 0)" }}
          transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          aria-hidden
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgba(255,43,64,0.2),transparent_55%)]" />
          <div className="relative w-[min(80vw,320px)] text-center">
            <motion.p
              className="font-display text-2xl font-semibold tracking-tight sm:text-3xl"
              initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              JOSHI<span className="text-[#ff2b40]">KARAN</span>
            </motion.p>
            <motion.p
              className="hud mt-3 text-white/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
            >
              Backend + AI Engineer
            </motion.p>
            <div className="mx-auto mt-6 h-px w-full overflow-hidden bg-white/10">
              <motion.div
                className="h-full bg-[#ff2b40] shadow-[0_0_12px_#ff2b40]"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: DURATION_MS / 1000 - 0.1, ease: [0.65, 0, 0.35, 1] }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

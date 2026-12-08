"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const LINES = [
  "INITIALIZING DEEP-SPACE RECEIVER",
  "LOCKING SIGNAL · 13.08°N 80.27°E",
  "DECRYPTING TRANSMISSION",
  "UPLINK ESTABLISHED",
];
const STEP_MS = 330;

/**
 * One-time (per session) intro: terminal lines + progress beam, then the curtain splits.
 * Rendered on the server so first-time visitors never see a flash of content; the
 * inline theme script sets html[data-uplink] for repeat visits / reduced motion,
 * which hides it via CSS before paint. Click, tap or any key skips it.
 */
export default function BootSequence() {
  const [show, setShow] = useState(true);
  const [step, setStep] = useState(0);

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

    const timers = LINES.map((_, i) => setTimeout(() => setStep(i + 1), 250 + i * STEP_MS));
    const done = setTimeout(() => setShow(false), 250 + LINES.length * STEP_MS + 280);
    const skip = () => setShow(false);
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      timers.forEach(clearTimeout);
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
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          aria-hidden
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgba(255,43,64,0.22),transparent_55%)]" />
          <div className="relative w-[min(88vw,440px)]">
            <div className="mb-8 flex items-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-[#ff2b40]" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-[#ff2b40]" />
              </span>
              <span className="hud text-[#ff2b40]">Incoming transmission</span>
            </div>
            <ul className="space-y-2 font-mono text-xs sm:text-sm">
              {LINES.map((line, i) => (
                <li
                  key={line}
                  className="flex items-center justify-between gap-4 transition-opacity duration-300"
                  style={{ opacity: step > i ? 1 : 0.12 }}
                >
                  <span>&gt; {line}</span>
                  <span className="text-[#ff2b40]">{step > i ? "OK" : "··"}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 h-px w-full overflow-hidden bg-white/10">
              <motion.div
                className="h-full bg-[#ff2b40] shadow-[0_0_12px_#ff2b40]"
                initial={{ width: "0%" }}
                animate={{ width: `${(step / LINES.length) * 100}%` }}
                transition={{ ease: "easeOut", duration: 0.3 }}
              />
            </div>
            <p className="hud mt-4 text-white/35">Tap to skip</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

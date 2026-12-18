"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, animate, motion } from "framer-motion";
import { EASE } from "@/components/motion";

/** Fired once the intro has cleared, so the hero can start its entrance. */
export const INTRO_DONE = "intro:done";

/** data-intro="1": intro skipped (set before paint). data-ready="1": intro just finished. */
function introFinished() {
  const d = document.documentElement.dataset;
  return d.intro === "1" || d.ready === "1";
}

function subscribeIntro(cb: () => void) {
  window.addEventListener(INTRO_DONE, cb);
  return () => window.removeEventListener(INTRO_DONE, cb);
}

/** True once the page may play its entrance animations. */
export function useIntroDone() {
  return useSyncExternalStore(subscribeIntro, introFinished, () => false);
}

/**
 * First-visit intro: a 0→100 counter and a Volt progress rule, then the panel
 * wipes upward. Skipped for repeat visits in the session and for reduced motion
 * (the inline head script sets data-intro="1" before paint in those cases).
 */
export default function Preloader() {
  const [n, setN] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Skipped intro: the overlay is already hidden by CSS ([data-intro='1'] .preloader).
    if (introFinished()) return;
    const c = animate(0, 100, {
      duration: 1.6,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setN(Math.round(v)),
      onComplete: () => {
        setDone(true);
        document.documentElement.dataset.ready = "1";
        try {
          sessionStorage.setItem("intro", "1");
        } catch {}
        window.dispatchEvent(new Event(INTRO_DONE));
      },
    });
    return () => c.stop();
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="preloader fixed inset-0 z-[100] flex flex-col justify-between bg-[#09090b] p-6 text-[#eeece6] sm:p-10"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.9, ease: EASE }}
          aria-hidden
        >
          <div className="label flex justify-between text-[#8e8c95]">
            <span>Joshikaran K</span>
            <span>Portfolio — 2026</span>
          </div>
          <div>
            <div className="h-px w-full bg-white/10">
              <div className="h-px bg-[#c8f03c]" style={{ width: `${n}%` }} />
            </div>
            <div className="mt-4 flex items-end justify-between">
              <span className="label text-[#8e8c95]">Assembling parts</span>
              <span className="font-display text-[clamp(5rem,22vw,16rem)] font-bold leading-[0.8] tracking-[-0.06em] tabular-nums">
                {String(n).padStart(3, "0")}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

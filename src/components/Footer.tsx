"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { profile } from "@/lib/data";
import { scrollToTop } from "@/components/motion";

export default function Footer() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["60%", "0%"]);

  return (
    <footer ref={ref} className="relative overflow-hidden border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 pt-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="label text-muted-foreground">
          © {new Date().getFullYear()} {profile.name} · 3D modelled in Sculta, rendered with three.js
        </p>
        <button
          onClick={scrollToTop}
          className="label group flex items-center gap-2 self-start text-muted-foreground transition-colors hover:text-foreground sm:self-auto"
        >
          Back to top
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line transition-transform duration-300 group-hover:-translate-y-1">
            <ArrowUp className="h-4 w-4" />
          </span>
        </button>
      </div>
      <motion.p
        style={{ y }}
        aria-hidden
        className="select-none whitespace-nowrap px-2 pt-6 text-center font-display text-[16.5vw] font-bold leading-[0.78] tracking-[-0.07em]"
      >
        <span className="bg-gradient-to-b from-foreground to-foreground/0 bg-clip-text text-transparent">JOSHIKARAN</span>
      </motion.p>
    </footer>
  );
}

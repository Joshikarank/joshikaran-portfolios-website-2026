"use client";

import { motion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { marquee } from "@/lib/data";
import { cn } from "@/lib/utils";

function Row({ items, reverse, className }: { items: string[]; reverse?: boolean; className?: string }) {
  const content = [...items, ...items];
  return (
    <div className={cn("flex overflow-hidden whitespace-nowrap py-4", className)}>
      <div className={cn("flex shrink-0", reverse ? "animate-marquee-rev" : "animate-marquee")}>
        {content.map((w, i) => (
          <span key={i} className="flex items-center gap-8 pr-8 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
            {w}
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 sm:h-7 sm:w-7" aria-hidden>
              <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" fill="currentColor" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Two crossing "tapes" of keywords that lean into the scroll velocity. */
export default function Marquee() {
  const { scrollY } = useScroll();
  const v = useSpring(useVelocity(scrollY), { stiffness: 120, damping: 30 });
  const skew = useTransform(v, [-2500, 0, 2500], [6, 0, -6], { clamp: true });

  return (
    <section aria-label="Focus areas" className="relative -my-6 overflow-hidden py-16 sm:py-24">
      <motion.div style={{ skewY: skew }}>
        <Row items={marquee} className="-rotate-2 bg-volt text-[#0a0b05]" />
        <Row items={[...marquee].reverse()} reverse className="relative -mt-2 rotate-[1.5deg] border-y border-line bg-background text-foreground/80" />
      </motion.div>
    </section>
  );
}

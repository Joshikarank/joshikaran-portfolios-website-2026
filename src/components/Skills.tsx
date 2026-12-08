"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Brain, Code, Database, GitBranch, Layers, Wrench, type LucideIcon } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/fx/Reveal";
import Sigil from "@/components/Sigil";
import { skillGroups } from "@/lib/data";
import { cn } from "@/lib/utils";

const icons: Record<string, LucideIcon> = {
  lang: Code,
  fw: Layers,
  ai: Brain,
  data: Database,
  ops: Wrench,
  tools: GitBranch,
};

export default function Skills() {
  const [active, setActive] = useState(0);
  const group = skillGroups[active];

  return (
    <section id="skills" className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
      <SectionHeading
        index="03"
        label="Star chart"
        title={
          <>
            The <span className="text-primary">stack</span> in orbit.
          </>
        }
        description="Select a system to bring its instruments into orbit."
      />

      <Reveal className="glass grid overflow-hidden rounded-3xl lg:grid-cols-[320px_1fr]">
        {/* System selector */}
        <div
          role="tablist"
          aria-label="Skill categories"
          className="flex gap-2 overflow-x-auto border-b border-border/60 p-3 [scrollbar-width:none] lg:flex-col lg:gap-1 lg:overflow-visible lg:border-b-0 lg:border-r lg:p-4"
        >
          {skillGroups.map((g, i) => {
            const Icon = icons[g.key];
            const on = i === active;
            return (
              <button
                key={g.key}
                role="tab"
                aria-selected={on}
                onClick={() => setActive(i)}
                onMouseEnter={() => window.matchMedia("(pointer: fine)").matches && setActive(i)}
                className={cn(
                  "relative flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-left transition-colors lg:w-full",
                  on ? "text-primary-foreground" : "text-foreground/70 hover:bg-muted/60 hover:text-foreground"
                )}
              >
                {on && (
                  <motion.span
                    layoutId="skill-tab"
                    className="absolute inset-0 rounded-2xl bg-primary shadow-[0_0_24px_-4px_var(--glow)]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon className="relative h-4 w-4" />
                <span className="relative whitespace-nowrap text-sm font-semibold">{g.title}</span>
                <span className={cn("hud relative ml-auto hidden text-[0.55rem] lg:block", on ? "text-primary-foreground/80" : "text-muted-foreground")}>
                  {String(g.items.length).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>

        {/* Orbit */}
        <div className="relative flex flex-col items-center justify-center gap-6 p-6 sm:p-10">
          <div className="relative aspect-square w-full max-w-[440px]">
            {[0, 1, 2].map((r) => (
              <div
                key={r}
                aria-hidden
                className={cn(
                  "absolute rounded-full border border-dashed border-foreground/10",
                  r === 0 && "inset-[6%] animate-spin-slower",
                  r === 1 && "inset-[22%] animate-[spin_50s_linear_infinite_reverse]",
                  r === 2 && "inset-[36%]"
                )}
              >
                {r < 2 && <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-primary/70" />}
              </div>
            ))}

            {/* core */}
            <div className="absolute inset-[38%] flex flex-col items-center justify-center rounded-full bg-[radial-gradient(circle,var(--glow),transparent_70%)]">
              <Sigil className="h-12 w-12 text-foreground sm:h-14 sm:w-14" />
            </div>

            <AnimatePresence mode="popLayout">
              {group.items.map((item, i) => {
                const n = group.items.length;
                const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
                const radius = i % 2 === 0 ? 44 : 30;
                const x = 50 + Math.cos(angle) * radius;
                const y = 50 + Math.sin(angle) * radius;
                return (
                  <motion.span
                    key={`${group.key}-${item}`}
                    className="glass-strong absolute flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[0.7rem] font-semibold shadow-lg sm:text-xs"
                    initial={{ opacity: 0, scale: 0.4, x: "-50%", y: "-50%", rotate: -30, left: "50%", top: "50%" }}
                    animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%", rotate: 0, left: `${x}%`, top: `${y}%` }}
                    exit={{ opacity: 0, scale: 0.4, left: "50%", top: "50%" }}
                    transition={{ type: "spring", stiffness: 160, damping: 18, delay: i * 0.04 }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_6px_var(--primary)]" />
                    {item}
                  </motion.span>
                );
              })}
            </AnimatePresence>
          </div>

          <p className="hud text-center text-[0.6rem] text-muted-foreground">
            System · <span className="text-primary">{group.title}</span> · {group.items.length} bodies detected
          </p>
        </div>
      </Reveal>
    </section>
  );
}

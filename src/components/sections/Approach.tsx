"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Bot,
  Cog,
  Network,
  SquareTerminal,
  type LucideIcon,
} from "lucide-react";
import Slot from "@/components/three/Slot";
import { GearsScene } from "@/components/three/lazy";
import { Reveal } from "@/components/motion";
import SectionHead, { Serif } from "./SectionHead";
import { principles, workflow } from "@/lib/data";

const ICONS: Record<(typeof principles)[number]["icon"], LucideIcon> = {
  cog: Cog,
  network: Network,
  bot: Bot,
  terminal: SquareTerminal,
};

/**
 * "Domain first, code second." The gears are the metaphor: the big wheel is
 * the domain, the pinion is the code — it only turns because the domain does.
 * Scrolling through the section drives the gear train.
 */
export default function Approach() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const flow = useRef<HTMLOListElement>(null);
  const { scrollYProgress: flowP } = useScroll({
    target: flow,
    offset: ["start 0.85", "end 0.6"],
  });
  const line = useTransform(flowP, [0, 1], ["0%", "100%"]);

  return (
    <section
      id="approach"
      className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-36"
    >
      <SectionHead
        index="01"
        label="Approach"
        lines={[
          "Domain first,",
          <>
            code <Serif className="text-volt-ink">second.</Serif>
          </>,
        ]}
        aside="I don't just write the system — I learn the world it runs in, well enough to talk shop with the people who live there."
      />

      <div
        ref={ref}
        className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14"
      >
        {/* Sticky gears panel */}
        <div className="lg:sticky lg:top-24 lg:h-[calc(100svh-8rem)]">
          <div className="relative h-[48vh] overflow-hidden rounded-[2rem] border border-line bg-card lg:h-full">
            <div aria-hidden className="absolute inset-0 bg-dots opacity-70" />
            <div
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,var(--glow),transparent_60%)]"
            />
            <Slot
              className="absolute inset-0"
              camera={{ position: [0, 0, 6.4], fov: 35 }}
              phone
            >
              <GearsScene progress={scrollYProgress} />
            </Slot>
            <div className="label absolute left-5 top-5 flex items-center gap-2 text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-foreground/70" /> Domain
              <span className="text-foreground/30">→ drives →</span>
              <span className="h-2 w-2 rounded-full bg-volt" /> Code
            </div>
            <p className="absolute bottom-5 left-5 right-5 max-w-xs text-sm text-muted-foreground">
              The big wheel is the domain. The code turns because it does —
              scroll to drive it.
            </p>
          </div>
        </div>

        {/* Principles */}
        <ol className="flex flex-col gap-4">
          {principles.map((p, i) => {
            const Icon = ICONS[p.icon];
            return (
              <Reveal as="li" key={p.title} delay={i * 0.05}>
                <article className="group relative overflow-hidden rounded-[1.75rem] border border-line bg-card p-6 transition-colors duration-500 hover:border-volt/60 sm:p-7">
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-foreground text-background transition-colors duration-500 group-hover:bg-volt group-hover:text-[#0a0b05]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="label text-muted-foreground">0{i + 1}</p>
                      <h3 className="mt-1 font-display text-2xl font-semibold tracking-tight">
                        {p.title}
                      </h3>
                    </div>
                  </div>
                  <p className="mt-4 leading-relaxed text-muted-foreground">
                    {p.body}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {p.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-line px-3 py-1 text-xs text-muted-foreground"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </ol>
      </div>

      {/* How a project moves */}
      <div className="relative mt-16">
        <div
          aria-hidden
          className="absolute left-0 right-0 top-[7px] hidden h-px bg-line lg:block"
        >
          <motion.div className="h-px bg-volt" style={{ width: line }} />
        </div>
        <ol
          ref={flow}
          className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6"
        >
          {workflow.map((w, i) => (
            <Reveal as="li" key={w.step} delay={i * 0.08} className="relative">
              <span className="relative z-10 block h-[15px] w-[15px] rounded-full border-2 border-volt bg-background" />
              <p className="label mt-5 text-volt-ink">0{i + 1}</p>
              <p className="mt-1 font-display text-xl font-semibold tracking-tight">
                {w.step}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {w.text}
              </p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

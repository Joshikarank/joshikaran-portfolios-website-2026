"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Calendar, MapPin } from "lucide-react";
import Reveal from "@/components/fx/Reveal";
import Spotlight from "@/components/fx/Spotlight";
import type { Experience } from "@/lib/data";

export default function Timeline({ experiences }: { experiences: Experience[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const beam = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <div ref={ref} className="relative">
      {/* rail + scroll-drawn beam */}
      <div className="absolute bottom-0 left-[11px] top-2 w-px bg-border md:left-[calc(28%+11px)]" aria-hidden />
      <motion.div
        aria-hidden
        style={{ scaleY: beam }}
        className="absolute bottom-0 left-[11px] top-2 w-px origin-top bg-gradient-to-b from-primary via-primary to-primary/0 shadow-[0_0_12px_var(--primary)] md:left-[calc(28%+11px)]"
      />

      <ol className="space-y-12 md:space-y-16">
        {experiences.map((exp, i) => (
          <li key={exp.slug} className="relative grid gap-4 pl-10 md:grid-cols-[28%_1fr] md:gap-0 md:pl-0">
            {/* node */}
            <span className="absolute left-0 top-1.5 flex h-[23px] w-[23px] items-center justify-center md:left-[28%]" aria-hidden>
              {exp.current && <span className="absolute h-full w-full animate-pulse-ring rounded-full bg-primary" />}
              <span className="relative h-[23px] w-[23px] rounded-full border border-primary/50 bg-background p-[5px]">
                <span className="block h-full w-full rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" />
              </span>
            </span>

            {/* meta column */}
            <Reveal className="md:pr-12 md:text-right">
              <p className="hud text-primary">{exp.current ? "● Active mission" : `Mission 0${experiences.length - i}`}</p>
              <p className="mt-2 flex items-center gap-1.5 font-mono text-sm text-foreground/80 md:justify-end">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground" /> {exp.dates}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground md:justify-end">
                <MapPin className="h-3.5 w-3.5" /> {exp.location} · {exp.type}
              </p>
            </Reveal>

            <Reveal delay={0.08} className="md:pl-12">
              <Spotlight className="p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">{exp.title}</h3>
                    <p className="mt-1 font-medium text-primary">{exp.company}</p>
                  </div>
                  <Link
                    href={`/${exp.slug}`}
                    className="group/btn inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary transition-all hover:bg-primary hover:text-primary-foreground"
                  >
                    Case file
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
                  </Link>
                </div>

                <p className="mt-4 text-sm text-foreground/80 sm:text-base">{exp.summary}</p>

                <ul className="mt-5 space-y-3">
                  {exp.points.map((pt) => (
                    <li key={pt} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                      <span className="mt-2 h-1 w-3 shrink-0 rounded-full bg-primary/70" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-wrap gap-2">
                  {exp.tags.map((t) => (
                    <span key={t} className="hud rounded-full border border-border bg-background/40 px-2.5 py-1 text-[0.58rem] text-foreground/70">
                      {t}
                    </span>
                  ))}
                </div>
              </Spotlight>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  );
}

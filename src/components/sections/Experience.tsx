"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Slot from "@/components/three/Slot";
import { BladesScene } from "@/components/three/lazy";
import { FlatBlades } from "@/components/flat/Flat";
import { Reveal } from "@/components/motion";
import SectionHead, { Serif } from "./SectionHead";
import { experiences } from "@/lib/data";

export default function Experience() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.6"] });
  const mono = useTransform(scrollYProgress, [0.15, 0.4], [1, 0]);
  const micro = useTransform(scrollYProgress, [0.3, 0.55], [0, 1]);
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section id="experience" className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-36">
      <SectionHead
        index="04"
        label="Experience"
        lines={["From monolith", <>to <Serif className="text-volt-ink">microservices.</Serif></>]}
        aside="I took a single, complex multi-tenant platform and split it into services that scale on their own — scroll to watch it happen."
      />

      <div ref={ref} className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        {/* Sticky 3D panel */}
        <div className="lg:sticky lg:top-24 lg:h-[calc(100svh-8rem)]">
          <div className="relative h-[52vh] overflow-hidden rounded-[2rem] border border-line bg-card lg:h-full">
            <div aria-hidden className="absolute inset-0 bg-dots opacity-70" />
            <Slot
              className="absolute inset-0"
              camera={{ position: [4.2, 3.4, 5.2], fov: 32 }}
              fallback={<FlatBlades progress={scrollYProgress} />}
            >
              <BladesScene progress={scrollYProgress} />
            </Slot>
            <div className="label absolute left-5 top-5 text-muted-foreground">system / architecture</div>
            <div className="absolute bottom-5 left-5 right-5">
              <div className="relative h-10 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                <motion.span style={{ opacity: mono }} className="absolute inset-0">
                  Monolith
                </motion.span>
                <motion.span style={{ opacity: micro }} className="absolute inset-0 text-volt-ink">
                  Microservices
                </motion.span>
              </div>
              <div className="mt-3 h-px w-full bg-line">
                <motion.div className="h-px bg-volt" style={{ width: bar }} />
              </div>
            </div>
          </div>
        </div>

        {/* Roles */}
        <ol className="flex flex-col gap-5">
          {experiences.map((e, i) => (
            <Reveal as="li" key={e.slug} delay={i * 0.05}>
              <Link
                href={`/${e.slug}`}
                data-cursor="Read"
                className="group relative block overflow-hidden rounded-[2rem] border border-line bg-card p-6 transition-colors duration-500 hover:border-volt/60 sm:p-8"
              >
                <div aria-hidden className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,var(--glow),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="relative flex items-start justify-between gap-4">
                  <div>
                    <p className="label text-muted-foreground">
                      {e.dates} · {e.type}
                    </p>
                    <h3 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{e.company}</h3>
                    <p className="mt-1 text-volt-ink">
                      {e.title} · {e.location}
                    </p>
                  </div>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line transition-all duration-500 group-hover:rotate-45 group-hover:border-volt group-hover:bg-volt group-hover:text-[#0a0b05]">
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </div>
                {e.current && (
                  <span className="relative mt-4 inline-flex items-center gap-2 rounded-full bg-volt/15 px-3 py-1 text-xs font-medium text-volt-ink">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-volt" /> Current role
                  </span>
                )}
                <p className="relative mt-5 leading-relaxed text-muted-foreground">{e.summary}</p>
                <ul className="relative mt-5 space-y-3">
                  {e.points.map((p) => (
                    <li key={p} className="flex gap-3 text-sm leading-relaxed sm:text-[0.95rem]">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-volt" />
                      <span className="text-foreground/85">{p}</span>
                    </li>
                  ))}
                </ul>
                <div className="relative mt-6 flex flex-wrap gap-2">
                  {e.tags.map((t) => (
                    <span key={t} className="rounded-full border border-line px-3 py-1 text-xs text-muted-foreground">
                      {t}
                    </span>
                  ))}
                </div>
                <p className="label relative mt-6 text-foreground/60 transition-colors group-hover:text-volt-ink">Read the case file →</p>
              </Link>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

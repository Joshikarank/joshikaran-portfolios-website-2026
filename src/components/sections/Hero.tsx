"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import Slot from "@/components/three/Slot";
import { StackScene } from "@/components/three/lazy";
import { FlatStack } from "@/components/flat/Flat";
import { CountUp, EASE, Magnetic, MaskLines, scrollToId } from "@/components/motion";
import { useIntroDone } from "@/components/Preloader";
import { Serif } from "./SectionHead";
import { profile, stats } from "@/lib/data";

function useClock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", { timeZone: profile.timezone, hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const ready = useIntroDone();
  const time = useClock();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "35%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const appear = (d: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.9, ease: EASE, delay: d },
  });

  return (
    <section ref={ref} id="top" className="relative flex min-h-[100svh] flex-col overflow-hidden px-5 pb-8 pt-24 sm:px-8 sm:pt-28">
      {/* Ambient light behind the sculpture */}
      <div aria-hidden className="pointer-events-none absolute right-[-10%] top-[5%] h-[70vh] w-[70vh] rounded-full bg-[radial-gradient(circle,var(--glow),transparent_65%)] blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-dots opacity-60 mask-fade-b" />

      {/* 3D sculpture — right half on desktop, upper area on mobile */}
      <Slot
        className="absolute inset-x-0 top-[8%] h-[42%] md:inset-y-0 md:left-auto md:right-0 md:top-[6%] md:h-[88%] md:w-[58%]"
        camera={{ position: [0, 0, 7.2], fov: 35 }}
        fallback={<FlatStack />}
      >
        <StackScene progress={scrollYProgress} />
      </Slot>

      {/* z-30 keeps the type above the WebGL canvas (z-20): the sculpture sits behind the headline. */}
      <div className="relative z-30 mx-auto flex w-full max-w-6xl flex-1 flex-col">
        {/* Meta row */}
        <motion.div {...appear(0.1)} className="label grid grid-cols-2 gap-y-2 text-muted-foreground md:grid-cols-4">
          <span>Portfolio © 2026</span>
          <span className="text-right md:text-left">
            <span className="md:hidden">{profile.location}</span>
            <span className="hidden md:inline">{profile.coords}</span>
          </span>
          <span className="hidden md:block">Chennai · {time || "--:--:--"} IST</span>
          <span className="hidden items-center justify-end gap-2 md:flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-volt opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-volt" />
            </span>
            Open to work
          </span>
        </motion.div>

        <motion.div style={{ y: textY, opacity: fade }} className="mt-auto pt-[44vh] md:pt-0">
          <motion.p {...appear(0.25)} className="mb-5 flex items-center gap-3 text-base text-muted-foreground sm:text-lg">
            <span className="h-px w-10 bg-volt" />
            Hi, I&apos;m <span className="font-medium text-foreground">{profile.name}</span>
          </motion.p>
          <MaskLines
            as="h1"
            play={ready}
            delay={0.3}
            stagger={0.12}
            className="font-display text-[clamp(3.6rem,12.5vw,11.5rem)] font-bold leading-[0.84] tracking-[-0.06em]"
            lines={[
              "Backend",
              <>
                &amp; AI <Serif className="text-volt-ink">engineer</Serif>
              </>,
            ]}
          />

          <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-[1fr_auto] md:items-end">
            <motion.p {...appear(0.7)} className="max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
              {profile.tagline}
            </motion.p>
            <motion.div {...appear(0.85)} className="flex flex-wrap items-center gap-3">
              <Magnetic>
                <button
                  onClick={() => scrollToId("projects")}
                  data-cursor="View"
                  className="group flex h-14 items-center gap-3 rounded-full bg-volt pl-6 pr-2 text-sm font-semibold text-[#0a0b05] transition-transform active:scale-[0.97]"
                >
                  See my work
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0a0b05] text-volt transition-transform duration-500 group-hover:rotate-[-45deg]">
                    <ArrowDownRight className="h-4 w-4" />
                  </span>
                </button>
              </Magnetic>
              <a
                href={`mailto:${profile.email}`}
                className="group flex h-14 items-center gap-2 rounded-full border border-foreground/20 px-6 text-sm font-semibold transition-colors hover:border-foreground"
              >
                Get in touch
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
              </a>
            </motion.div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.dl {...appear(1)} className="mt-12 grid grid-cols-2 border-t border-line md:grid-cols-4">
          {stats.map((s, i) => (
            <div key={s.label} className={`py-5 ${i % 2 ? "pl-5" : "pr-5"} md:px-0 ${i ? "md:border-l md:border-line md:pl-6" : ""}`}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                <CountUp to={s.value} />
                <span className="text-volt-ink">{s.suffix}</span>
              </dd>
              <dd className="mt-1 text-sm text-muted-foreground">{s.label}</dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}

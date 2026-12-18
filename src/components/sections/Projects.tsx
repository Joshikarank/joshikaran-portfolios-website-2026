"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Slot from "@/components/three/Slot";
import { CandlesScene, MonogramScene, PcbScene, RagScene } from "@/components/three/lazy";
import { FlatCandles, FlatMonogram, FlatPcb, FlatRag } from "@/components/flat/Flat";
import { GithubIcon } from "@/components/BrandIcons";
import { MaskLines, Reveal } from "@/components/motion";
import { Serif } from "./SectionHead";
import { projects, type Project } from "@/lib/projects";
import { profile } from "@/lib/data";

const SCENES: Record<Project["model"], { Scene: ComponentType; Flat: ComponentType; camera: [number, number, number] }> = {
  candles: { Scene: CandlesScene, Flat: FlatCandles, camera: [0, 0.5, 5.6] },
  pcb: { Scene: PcbScene, Flat: FlatPcb, camera: [0, 1.3, 5] },
  rag: { Scene: RagScene, Flat: FlatRag, camera: [0, 0.8, 5.4] },
  monogram: { Scene: MonogramScene, Flat: FlatMonogram, camera: [0, 0, 5.2] },
};

function Card({ p, i }: { p: Project; i: number }) {
  const { Scene, Flat, camera } = SCENES[p.model];
  return (
    <article className="group relative grid h-full w-full overflow-hidden rounded-[2rem] border border-line bg-card md:grid-cols-[1fr_1.1fr]">
      <div className="relative z-10 flex flex-col p-6 sm:p-10">
        <div className="label flex items-center justify-between text-muted-foreground">
          <span>{p.kind}</span>
          <span>
            {String(i + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
          </span>
        </div>
        <h3 className="mt-6 font-display text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-[0.95] tracking-[-0.04em]">{p.title}</h3>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">{p.description}</p>
        <div className="mt-auto pt-8">
          <p className="font-display text-5xl font-bold tracking-tight text-volt-ink sm:text-6xl">{p.metric.value}</p>
          <p className="mt-1 text-sm text-muted-foreground">{p.metric.label}</p>
          <div className="mt-6 flex flex-wrap gap-1.5">
            {p.tech.map((t) => (
              <span key={t} className="rounded-full border border-line px-3 py-1 text-xs">
                {t}
              </span>
            ))}
          </div>
          <div className="mt-6 flex gap-2">
            <a
              href={p.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-transform active:scale-[0.97]"
            >
              <GithubIcon className="h-4 w-4" /> Code
            </a>
            {p.liveUrl && (
              <a
                href={p.liveUrl}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line px-5 text-sm font-medium transition-colors hover:border-foreground"
              >
                Live <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="relative min-h-[300px] border-t border-line md:border-l md:border-t-0">
        <div aria-hidden className="absolute inset-0 bg-dots" />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,var(--glow),transparent_60%)]" />
        <span aria-hidden className="text-outline absolute -bottom-6 right-4 select-none font-display text-[10rem] font-bold leading-none tracking-tighter opacity-60">
          {String(i + 1).padStart(2, "0")}
        </span>
        <Slot className="absolute inset-0" camera={{ position: camera, fov: 35 }} fallback={<Flat />}>
          <Scene />
        </Slot>
      </div>
    </article>
  );
}

function Intro() {
  return (
    <div className="flex h-full flex-col justify-between">
      <Reveal className="flex items-center gap-3">
        <span className="label text-volt-ink">(06)</span>
        <span className="h-px w-12 bg-foreground/25" />
        <span className="label text-muted-foreground">Selected work</span>
      </Reveal>
      <div>
        <MaskLines
          as="h2"
          inView
          lines={["Things I've", <>built &amp; <Serif className="text-volt-ink">shipped.</Serif></>]}
          className="font-display text-[clamp(2.6rem,7vw,6rem)] font-semibold leading-[0.92] tracking-[-0.045em]"
        />
        <Reveal delay={0.2} className="mt-6 max-w-sm text-muted-foreground">
          Each model here was generated as real, watertight CAD geometry with Sculta — then lit and animated live in WebGL.
        </Reveal>
      </div>
    </div>
  );
}

export default function Projects() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  const [dist, setDist] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useLayoutEffect(() => {
    if (!wide || !track.current) return;
    const measure = () => track.current && setDist(Math.max(0, track.current.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [wide]);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, (v) => -v * dist);
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  if (!wide) {
    return (
      <section id="projects" ref={section} className="relative px-5 py-24 sm:px-8">
        <div className="mb-12 h-72">
          <Intro />
        </div>
        <div className="flex flex-col gap-6">
          {projects.map((p, i) => (
            <Reveal key={p.title}>
              <Card p={p} i={i} />
            </Reveal>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section id="projects" ref={section} className="relative" style={{ height: `calc(100svh + ${dist}px)` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <motion.div ref={track} style={{ x }} className="flex h-[min(76svh,680px)] gap-6 pl-[max(2rem,calc((100vw-72rem)/2+2rem))] pr-8 will-change-transform">
          <div className="w-[min(36vw,460px)] shrink-0 py-2">
            <Intro />
          </div>
          {projects.map((p, i) => (
            <div key={p.title} className="h-full w-[min(78vw,1040px)] shrink-0">
              <Card p={p} i={i} />
            </div>
          ))}
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            data-cursor="Open"
            className="group flex h-full w-[min(30vw,380px)] shrink-0 flex-col justify-between rounded-[2rem] border border-dashed border-line p-8 transition-colors hover:border-volt"
          >
            <span className="label text-muted-foreground">More</span>
            <span>
              <span className="block font-display text-4xl font-semibold leading-tight tracking-tight">
                Everything else lives on <Serif className="text-volt-ink">GitHub.</Serif>
              </span>
              <span className="mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-volt text-[#0a0b05] transition-transform duration-500 group-hover:rotate-45">
                <ArrowUpRight className="h-6 w-6" />
              </span>
            </span>
          </a>
        </motion.div>
        <div className="mx-auto mt-8 flex w-full max-w-6xl items-center gap-4 px-8">
          <span className="label text-muted-foreground">Scroll</span>
          <div className="h-px flex-1 bg-line">
            <motion.div className="h-px bg-volt" style={{ width: bar }} />
          </div>
        </div>
      </div>
    </section>
  );
}

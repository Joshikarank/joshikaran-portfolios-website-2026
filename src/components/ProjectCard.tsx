"use client";

import { useEffect, useId, useMemo, useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { ArrowUpRight, Radio } from "lucide-react";
import Spotlight from "@/components/fx/Spotlight";
import Skeleton from "@/components/fx/Skeleton";
import { GithubIcon } from "@/components/BrandIcons";
import { profile } from "@/lib/data";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

/** Deterministic PRNG so server and client draw identical art. */
function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Procedural "intercepted signal" artwork: a constellation over a waveform. */
function SignalArt({ seed }: { seed: string }) {
  const gid = `fade-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const { stars, links, wave } = useMemo(() => {
    const r = rng(seed);
    const stars = Array.from({ length: 9 }, () => ({ x: 30 + r() * 340, y: 25 + r() * 130, s: 1 + r() * 2.2 }));
    const links = stars.slice(1).map((s, i) => [stars[i], s] as const);
    const freq = 2 + r() * 4;
    const amp = 10 + r() * 16;
    const phase = r() * Math.PI * 2;
    let d = "";
    for (let x = 0; x <= 400; x += 4) {
      const y = 150 + Math.sin(x / (400 / (freq * Math.PI)) + phase) * amp * Math.sin((x / 400) * Math.PI) + (r() - 0.5) * 6;
      d += `${x === 0 ? "M" : "L"}${x},${y.toFixed(1)} `;
    }
    return { stars, links, wave: d };
  }, [seed]);

  return (
    <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" x2="1">
          <stop offset="0" stopColor="var(--primary)" stopOpacity="0" />
          <stop offset="0.5" stopColor="var(--primary)" stopOpacity="1" />
          <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={`v${i}`} x1={i * 50} y1="0" x2={i * 50} y2="200" stroke="currentColor" strokeOpacity="0.06" />
      ))}
      {Array.from({ length: 5 }).map((_, i) => (
        <line key={`h${i}`} x1="0" y1={i * 50} x2="400" y2={i * 50} stroke="currentColor" strokeOpacity="0.06" />
      ))}
      <path d={wave} fill="none" stroke={`url(#${gid})`} strokeWidth="1.5" className="[stroke-dasharray:800] [stroke-dashoffset:800] group-hover/spot:[stroke-dashoffset:0] transition-[stroke-dashoffset] duration-[1.6s] ease-out" />
      <path d={wave} fill="none" stroke="var(--primary)" strokeOpacity="0.25" strokeWidth="1" />
      {links.map(([a, b], i) => (
        <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="currentColor" strokeOpacity="0.22" strokeDasharray="2 4" />
      ))}
      {stars.map((s, i) => (
        <g key={i}>
          <circle cx={s.x} cy={s.y} r={s.s * 3} fill="var(--primary)" opacity="0.12" />
          <circle cx={s.x} cy={s.y} r={s.s} fill={i === 0 ? "var(--primary)" : "currentColor"} />
        </g>
      ))}
    </svg>
  );
}

type Props = { project: Project; index: number; featured?: boolean };

export default function ProjectCard({ project, index, featured }: Props) {
  const { title, kind, metric, description, tech, github, liveUrl } = project;
  const artRef = useRef<HTMLDivElement>(null);
  const inView = useInView(artRef, { once: true, margin: "-15%" });
  const [decoded, setDecoded] = useState(false);
  const [popup, setPopup] = useState(false);

  // Brief "decoding" skeleton the first time the card enters view.
  useEffect(() => {
    if (!inView) return;
    const t = setTimeout(() => setDecoded(true), 650);
    return () => clearTimeout(t);
  }, [inView]);

  useEffect(() => {
    if (!popup) return;
    const t = setTimeout(() => setPopup(false), 3200);
    return () => clearTimeout(t);
  }, [popup]);

  const repoIsPlaceholder = /^https:\/\/github\.com\/?$/.test(github);
  const repoHref = repoIsPlaceholder ? profile.github : github;

  const onLive = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!liveUrl) return;
    const target = liveUrl.startsWith("http") ? new URL(liveUrl).pathname : liveUrl;
    if (!liveUrl.startsWith("http") && target === window.location.pathname) {
      e.preventDefault();
      setPopup(true);
    }
  };

  return (
    <Spotlight tilt className={cn("group h-full", featured && "md:grid md:grid-cols-[1.1fr_1fr]")}>
      {/* Art */}
      <div
        ref={artRef}
        className={cn(
          "relative h-44 overflow-hidden border-b border-border/60 text-foreground sm:h-52",
          featured && "md:h-full md:min-h-[320px] md:border-b-0 md:border-r"
        )}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,var(--glow),transparent_60%)] opacity-60" />
        <AnimatePresence mode="wait">
          {decoded ? (
            <motion.div key="art" className="absolute inset-0" initial={{ opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 0.6 }}>
              <SignalArt seed={title} />
            </motion.div>
          ) : (
            <motion.div key="sk" className="absolute inset-0 flex flex-col justify-end gap-2.5 p-6" exit={{ opacity: 0 }}>
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-3 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
              <span className="hud mt-2 text-[0.55rem] text-muted-foreground">Decoding signal…</span>
            </motion.div>
          )}
        </AnimatePresence>
        <span className="hud absolute left-5 top-5 text-[0.6rem] text-muted-foreground">
          ART-{String(index + 1).padStart(3, "0")}
        </span>
        <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
          <div>
            <div className="font-display text-4xl font-bold tracking-tight text-primary drop-shadow-[0_0_18px_var(--glow)] sm:text-5xl">{metric.value}</div>
            <div className="hud mt-1 text-[0.55rem] text-foreground/70">{metric.label}</div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="relative flex flex-col p-6 sm:p-8">
        <p className="hud text-[0.6rem] text-primary">{kind}</p>
        <h3 className="mt-2 font-display text-xl font-semibold tracking-tight transition-colors group-hover:text-primary sm:text-2xl">{title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {tech.map((t) => (
            <span key={t} className="rounded-full border border-border bg-background/50 px-2.5 py-1 text-[0.7rem] font-medium text-foreground/75">
              {t}
            </span>
          ))}
        </div>

        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          <a
            href={repoHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-semibold transition-all hover:border-primary/60 hover:text-primary"
          >
            <GithubIcon className="h-3.5 w-3.5" />
            {repoIsPlaceholder ? "GitHub profile" : "Source"}
          </a>
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer"
              onClick={onLive}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-[0_0_20px_-6px_var(--glow)] transition-shadow hover:shadow-[0_0_28px_-4px_var(--glow)]"
            >
              Live <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      <AnimatePresence>
        {popup && (
          <motion.div
            className="absolute inset-0 z-20 flex items-center justify-center bg-background/70 p-6 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPopup(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              className="glass-strong max-w-sm rounded-2xl p-6 text-center"
            >
              <Radio className="mx-auto h-6 w-6 text-primary" />
              <p className="mt-3 font-display text-lg font-semibold">You&apos;re already here.</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                This portfolio is the live build — deployed on Vercel and actively maintained.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Spotlight>
  );
}

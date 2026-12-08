"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, FileText } from "lucide-react";
import ScrambleText from "@/components/fx/ScrambleText";
import Magnetic from "@/components/fx/Magnetic";
import CountUp from "@/components/fx/CountUp";
import { GithubIcon, LinkedinIcon } from "@/components/BrandIcons";
import { profile, stats } from "@/lib/data";
import { cn } from "@/lib/utils";

function LocalTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: profile.timezone });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{time ?? "--:--"}</span>;
}

function Orbital() {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative mx-auto aspect-square w-[min(78vw,340px)] sm:w-[380px] lg:w-[440px]">
      {/* planet glow */}
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,var(--glow),transparent_70%)] blur-2xl" />

      {/* rings */}
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full animate-spin-slow text-foreground" aria-hidden>
        <circle cx="200" cy="200" r="196" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="2 6" />
        <circle cx="200" cy="4" r="4" fill="var(--primary)" />
        <circle cx="200" cy="4" r="10" fill="var(--primary)" opacity="0.2" />
      </svg>
      <svg viewBox="0 0 400 400" className="absolute inset-[7%] h-[86%] w-[86%] animate-[spin_26s_linear_infinite_reverse] text-foreground" aria-hidden>
        <circle cx="200" cy="200" r="198" fill="none" stroke="currentColor" strokeOpacity="0.18" />
        <path d="M 200 2 A 198 198 0 0 1 398 200" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="398" cy="200" r="3" fill="currentColor" />
      </svg>
      {/* ticks */}
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full text-foreground" aria-hidden>
        {Array.from({ length: 72 }).map((_, i) => (
          <line
            key={i}
            x1="200" y1="14" x2="200" y2={i % 6 === 0 ? 24 : 18}
            stroke="currentColor" strokeOpacity={i % 6 === 0 ? 0.35 : 0.12}
            transform={`rotate(${i * 5} 200 200)`}
          />
        ))}
      </svg>

      {/* portrait viewport */}
      <div className="group absolute inset-[15%] overflow-hidden rounded-full border border-primary/30 shadow-[0_0_60px_-10px_var(--glow)]" data-cursor>
        {!loaded && <div className="shimmer absolute inset-0" />}
        <Image
          src="/joshikaran.png"
          alt="Portrait of Joshikaran K"
          fill
          priority
          sizes="(max-width: 640px) 60vw, 320px"
          onLoad={() => setLoaded(true)}
          className={cn(
            "scale-110 object-cover object-[50%_35%] grayscale contrast-125 transition-all duration-700 group-hover:scale-100 group-hover:grayscale-0 group-hover:contrast-100",
            loaded ? "opacity-100" : "opacity-0"
          )}
        />
        {/* red duotone wash */}
        <div className="pointer-events-none absolute inset-0 bg-primary mix-blend-multiply opacity-70 transition-opacity duration-700 group-hover:opacity-0 dark:opacity-60" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,transparent_35%,rgba(5,3,4,0.65))] transition-opacity duration-700 group-hover:opacity-40" />
        {/* scanline */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1/4 animate-scan bg-gradient-to-b from-transparent via-white/15 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.18)_0_1px,transparent_1px_3px)] opacity-40" />
      </div>

      {/* HUD tags */}
      <div className="glass hud absolute -left-2 top-[18%] rounded-lg px-2.5 py-1.5 text-[0.55rem] sm:-left-6 sm:text-[0.6rem]">
        <span className="text-muted-foreground">ID</span> <span className="text-foreground">JK-2002</span>
      </div>
      <div className="glass hud absolute -right-2 top-[58%] flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[0.55rem] sm:-right-6 sm:text-[0.6rem]">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
        <span className="text-foreground">Online</span>
      </div>
      <div className="hud absolute bottom-[2%] left-1/2 -translate-x-1/2 text-[0.55rem] text-muted-foreground">
        Hover to decode
      </div>
    </div>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const orbY = useTransform(scrollY, [0, 800], [0, reduce ? 0 : 120]);
  const textY = useTransform(scrollY, [0, 800], [0, reduce ? 0 : -60]);
  const fade = useTransform(scrollY, [0, 600], [1, reduce ? 1 : 0.2]);

  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <section className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden px-5 pb-10 pt-28 sm:px-8 sm:pt-32">
      {/* HUD frame corners (desktop) */}
      <div aria-hidden className="pointer-events-none absolute inset-6 hidden lg:block">
        {["left-0 top-20 border-l border-t", "right-0 top-20 border-r border-t", "left-0 bottom-0 border-l border-b", "right-0 bottom-0 border-r border-b"].map((c) => (
          <span key={c} className={cn("absolute h-6 w-6 border-primary/50", c)} />
        ))}
        <span className="hud absolute left-8 top-20 text-[0.6rem] text-muted-foreground">{profile.coords}</span>
        <span className="hud absolute bottom-2 right-8 text-[0.6rem] text-muted-foreground">
          Sector 07 · Signal strength ▮▮▮▮▯
        </span>
      </div>

      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-6">
        <motion.div style={{ y: textY, opacity: fade }} className="order-2 text-center lg:order-1 lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="glass mx-auto inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 lg:mx-0"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-primary" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            <span className="hud text-[0.6rem] text-foreground/80">
              Open to <span className="hidden sm:inline">new </span>missions · <span className="hidden sm:inline">Chennai </span><LocalTime />
            </span>
          </motion.div>

          <h1 className="mt-6 font-display font-bold leading-[0.88] tracking-[-0.04em]">
            <motion.span
              className="block text-[clamp(3.1rem,17vw,8.5rem)]"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.1, ease }}
            >
              <ScrambleText text="JOSHI" delay={250} duration={900} hover />
            </motion.span>
            <motion.span
              className="relative block text-[clamp(3.1rem,17vw,8.5rem)] text-signal"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.2, ease }}
            >
              <ScrambleText text="KARAN" delay={450} duration={1000} hover />
            </motion.span>
          </h1>

          <motion.p
            className="mt-6 flex items-center justify-center gap-3 font-mono text-sm text-primary lg:justify-start"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <span className="h-px w-8 bg-primary" />
            {profile.role}
            <span className="caret inline-block h-4 w-2 bg-primary" />
          </motion.p>

          <motion.p
            className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.7, ease }}
          >
            {profile.tagline}
          </motion.p>

          <motion.div
            className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, duration: 0.7, ease }}
          >
            <Magnetic>
              <Link
                href="#projects"
                className="group relative inline-flex h-12 items-center gap-2 overflow-hidden rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_0_30px_-4px_var(--glow)] transition-shadow hover:shadow-[0_0_46px_-2px_var(--glow)]"
              >
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                Explore work
                <ArrowDownRight className="h-4 w-4 transition-transform group-hover:rotate-[-45deg]" />
              </Link>
            </Magnetic>
            <Magnetic>
              <a
                href={profile.resume}
                target="_blank"
                rel="noreferrer"
                className="glass inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold transition-colors hover:border-primary/50"
              >
                <FileText className="h-4 w-4 text-primary" />
                Résumé
                <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
              </a>
            </Magnetic>
            <div className="flex gap-2">
              {[
                { href: profile.github, label: "GitHub", Icon: GithubIcon },
                { href: profile.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
              ].map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="glass flex h-12 w-12 items-center justify-center rounded-full text-lg transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          style={{ y: orbY }}
          className="order-1 lg:order-2"
          initial={{ opacity: 0, scale: 0.85, rotate: -8 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1.2, delay: 0.15, ease }}
        >
          <Orbital />
        </motion.div>
      </div>

      {/* Telemetry strip */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.05, duration: 0.8, ease }}
        className="glass mx-auto mt-14 grid w-full max-w-6xl grid-cols-2 overflow-hidden rounded-2xl sm:grid-cols-4"
      >
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={cn(
              "relative border-border/60 px-5 py-4 sm:px-6 sm:py-5",
              i < 2 && "border-b sm:border-b-0",
              i % 2 === 0 && "border-r",
              i < 3 && "sm:border-r"
            )}
          >
            <div className="font-display text-2xl font-semibold sm:text-3xl">
              <CountUp to={s.value} suffix={s.suffix} />
            </div>
            <div className="hud mt-1 text-[0.58rem] text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </motion.div>

      <a
        href="#about"
        aria-label="Scroll to about"
        className="mx-auto mt-8 flex flex-col items-center gap-2 text-muted-foreground transition-colors hover:text-primary"
      >
        <span className="hud text-[0.55rem]">Scroll</span>
        <span className="relative h-10 w-px overflow-hidden bg-border">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scan_1.8s_ease-in-out_infinite] bg-primary" />
        </span>
      </a>
    </section>
  );
}

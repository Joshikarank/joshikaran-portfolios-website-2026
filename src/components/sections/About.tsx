"use client";

import Image from "next/image";
import { GraduationCap, MapPin, Sparkles } from "lucide-react";
import { Reveal, ScrollWords, Tilt } from "@/components/motion";
import { about, education, experiences, profile } from "@/lib/data";

export default function About() {
  const current = experiences.find((e) => e.current);

  return (
    <section id="about" className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-36">
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <Reveal className="flex items-center gap-3">
            <span className="label text-volt-ink">(03)</span>
            <span className="h-px w-12 bg-foreground/25" />
            <span className="label text-muted-foreground">About</span>
          </Reveal>

          <ScrollWords
            text={about}
            className="mt-8 font-display text-[clamp(1.75rem,3.6vw,3rem)] font-medium leading-[1.12] tracking-[-0.03em]"
          />

          <Reveal className="mt-10 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            <p>{profile.bio}</p>
          </Reveal>

          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            <Reveal className="rounded-2xl border border-line bg-card p-5">
              <GraduationCap className="h-5 w-5 text-volt-ink" />
              <p className="mt-4 font-medium">{education.degree}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {education.school} · {education.dates}
              </p>
            </Reveal>
            <Reveal delay={0.08} className="rounded-2xl border border-line bg-card p-5">
              <Sparkles className="h-5 w-5 text-volt-ink" />
              <p className="mt-4 font-medium">End-to-end ownership</p>
              <p className="mt-1 text-sm text-muted-foreground">
                From schema to deploy — architecture, code quality and data-privacy compliance treated as features.
              </p>
            </Reveal>
          </div>
        </div>

        <Reveal className="lg:col-span-5" delay={0.1}>
          <Tilt className="mx-auto aspect-[4/5] w-full max-w-md rounded-[2rem] lg:sticky lg:top-28">
            <div className="relative h-full w-full overflow-hidden rounded-[2rem] border border-line bg-card">
              <Image
                src="/joshikaran.png"
                alt={`Portrait of ${profile.name}`}
                fill
                sizes="(min-width: 1024px) 420px, 90vw"
                className="object-cover grayscale-[35%] transition duration-700 hover:grayscale-0"
                priority={false}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/40 px-3 py-1.5 text-xs text-white backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-volt" /> {current ? `Currently @ ${current.company}` : "Open to work"}
              </div>
              <div className="absolute inset-x-0 bottom-0 p-6 text-white [transform:translateZ(40px)]">
                <p className="font-display text-3xl font-semibold tracking-tight">{profile.name}</p>
                <p className="mt-1 text-sm text-white/70">{profile.role}</p>
                <p className="label mt-4 flex items-center gap-1.5 text-white/60">
                  <MapPin className="h-3 w-3" /> {profile.location} · {profile.coords}
                </p>
              </div>
            </div>
          </Tilt>
        </Reveal>
      </div>
    </section>
  );
}

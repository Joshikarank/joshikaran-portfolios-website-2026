import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { MaskLines, Reveal } from "@/components/motion";
import { Serif } from "@/components/sections/SectionHead";
import type { Experience } from "@/lib/data";
import { experiences } from "@/lib/data";

export type CaseSection =
  | { kind: "text"; title: string; paragraphs: string[] }
  | { kind: "list"; title: string; intro?: string; items: { label?: string; text: string }[] }
  | { kind: "grid"; title: string; intro?: string; columns: { title: string; items: string[] }[] }
  | { kind: "stats"; title: string; stats: { value: string; label: string }[] };

function Body({ s }: { s: CaseSection }) {
  switch (s.kind) {
    case "text":
      return (
        <div className="space-y-4">
          {s.paragraphs.map((p) => (
            <p key={p} className="text-lg leading-relaxed text-muted-foreground">
              {p}
            </p>
          ))}
        </div>
      );
    case "list":
      return (
        <>
          {s.intro && <p className="mb-5 text-lg leading-relaxed text-muted-foreground">{s.intro}</p>}
          <ul className="divide-y divide-line border-y border-line">
            {s.items.map((it) => (
              <li key={it.text} className="grid gap-1 py-5 sm:grid-cols-[14rem_1fr] sm:gap-6">
                {it.label && <span className="font-display text-lg font-semibold tracking-tight">{it.label}</span>}
                <span className="leading-relaxed text-muted-foreground">{it.text}</span>
              </li>
            ))}
          </ul>
        </>
      );
    case "grid":
      return (
        <>
          {s.intro && <p className="mb-5 text-lg leading-relaxed text-muted-foreground">{s.intro}</p>}
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {s.columns.map((c) => (
              <div key={c.title} className="rounded-2xl border border-line bg-card p-5">
                <p className="label text-volt-ink">{c.title}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {c.items.map((i) => (
                    <li key={i} className="rounded-full border border-line px-3 py-1 text-xs">
                      {i}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </>
      );
    case "stats":
      return (
        <div className="grid grid-cols-2 gap-3">
          {s.stats.map((st) => (
            <div key={st.label} className="rounded-2xl border border-line bg-card p-6">
              <div className="font-display text-3xl font-bold tracking-tight text-volt-ink sm:text-4xl">{st.value}</div>
              <div className="mt-2 text-sm text-muted-foreground">{st.label}</div>
            </div>
          ))}
        </div>
      );
  }
}

export default function CaseFile({ exp, sections }: { exp: Experience; sections: CaseSection[] }) {
  const idx = experiences.findIndex((e) => e.slug === exp.slug);
  const next = experiences[(idx + 1) % experiences.length];

  return (
    <article className="mx-auto max-w-5xl px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
      <Reveal>
        <Link
          href="/#experience"
          className="group inline-flex h-11 items-center gap-2 rounded-full border border-line px-5 text-sm transition-colors hover:border-foreground"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          Back to experience
        </Link>
      </Reveal>

      <header className="mt-14 border-b border-line pb-12">
        <Reveal className="label text-volt-ink">Case file · {exp.current ? "Current role" : "Previous role"}</Reveal>
        <MaskLines
          as="h1"
          lines={[exp.company]}
          className="mt-5 font-display text-[clamp(3rem,10vw,7.5rem)] font-bold leading-[0.88] tracking-[-0.055em]"
        />
        <Reveal delay={0.2} className="mt-5 text-xl sm:text-2xl">
          <Serif className="text-volt-ink">{exp.title}</Serif>
        </Reveal>
        <Reveal delay={0.3} className="label mt-8 grid grid-cols-2 gap-4 text-muted-foreground sm:grid-cols-3">
          <span>
            <span className="block text-foreground/40">Where</span>
            {exp.location}
          </span>
          <span>
            <span className="block text-foreground/40">When</span>
            {exp.dates}
          </span>
          <span>
            <span className="block text-foreground/40">Type</span>
            {exp.type}
          </span>
        </Reveal>
      </header>

      <div className="divide-y divide-line">
        {sections.map((s, i) => (
          <Reveal key={s.title} className="grid gap-6 py-12 md:grid-cols-[16rem_1fr] md:gap-10">
            <div>
              <span className="label text-muted-foreground">({String(i + 1).padStart(2, "0")})</span>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight sm:text-3xl">{s.title}</h2>
            </div>
            <div>
              <Body s={s} />
            </div>
          </Reveal>
        ))}
      </div>

      {next && next.slug !== exp.slug && (
        <Reveal className="mt-8">
          <Link
            href={`/${next.slug}`}
            data-cursor="Next"
            className="group flex items-center justify-between gap-4 overflow-hidden rounded-[2rem] border border-line bg-card p-8 transition-colors hover:border-volt/60 sm:p-10"
          >
            <span>
              <span className="label text-muted-foreground">Next case file</span>
              <span className="mt-3 block font-display text-4xl font-semibold tracking-tight sm:text-5xl">{next.company}</span>
            </span>
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-volt text-[#0a0b05] transition-transform duration-500 group-hover:rotate-45">
              <ArrowUpRight className="h-6 w-6" />
            </span>
          </Link>
        </Reveal>
      )}
    </article>
  );
}

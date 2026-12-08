import Link from "next/link";
import { ArrowLeft, ArrowRight, Briefcase, Calendar, MapPin } from "lucide-react";
import Reveal from "@/components/fx/Reveal";
import Spotlight from "@/components/fx/Spotlight";
import ScrambleText from "@/components/fx/ScrambleText";
import type { Experience } from "@/lib/data";
import { experiences } from "@/lib/data";

export type CaseSection =
  | { kind: "text"; title: string; paragraphs: string[] }
  | { kind: "list"; title: string; intro?: string; items: { label?: string; text: string }[] }
  | { kind: "grid"; title: string; intro?: string; columns: { title: string; items: string[] }[] }
  | { kind: "stats"; title: string; stats: { value: string; label: string }[] };

function Section({ s, n }: { s: CaseSection; n: number }) {
  const head = (
    <div className="mb-5 flex items-center gap-3">
      <span className="hud text-primary">{String(n).padStart(2, "0")}</span>
      <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">{s.title}</h2>
    </div>
  );

  if (s.kind === "stats") {
    return (
      <div>
        {head}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {s.stats.map((st) => (
            <Spotlight key={st.label} className="p-5 sm:p-6">
              <div className="font-display text-2xl font-bold tracking-tight text-primary sm:text-3xl">{st.value}</div>
              <div className="mt-1.5 text-sm text-muted-foreground">{st.label}</div>
            </Spotlight>
          ))}
        </div>
      </div>
    );
  }

  return (
    <Spotlight className="p-6 sm:p-8">
      {head}
      {s.kind === "text" &&
        s.paragraphs.map((p) => (
          <p key={p} className="mt-3 leading-relaxed text-muted-foreground first-of-type:mt-0">
            {p}
          </p>
        ))}
      {s.kind === "list" && (
        <>
          {s.intro && <p className="mb-4 leading-relaxed text-muted-foreground">{s.intro}</p>}
          <ul className="space-y-3.5">
            {s.items.map((it) => (
              <li key={it.text} className="flex gap-3 leading-relaxed">
                <span className="mt-2.5 h-1 w-3 shrink-0 rounded-full bg-primary" />
                <span className="text-muted-foreground">
                  {it.label && <strong className="font-semibold text-foreground">{it.label}: </strong>}
                  {it.text}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {s.kind === "grid" && (
        <>
          {s.intro && <p className="mb-5 leading-relaxed text-muted-foreground">{s.intro}</p>}
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {s.columns.map((c) => (
              <div key={c.title} className="rounded-2xl border border-border/70 bg-background/40 p-4">
                <p className="hud text-[0.6rem] text-primary">{c.title}</p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {c.items.map((i) => (
                    <li key={i} className="rounded-full border border-border px-2.5 py-1 text-xs font-medium">
                      {i}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </>
      )}
    </Spotlight>
  );
}

export default function CaseFile({ exp, sections }: { exp: Experience; sections: CaseSection[] }) {
  const idx = experiences.findIndex((e) => e.slug === exp.slug);
  const next = experiences[(idx + 1) % experiences.length];

  return (
    <article className="mx-auto max-w-4xl px-5 pb-16 pt-28 sm:px-8 sm:pt-36">
      <Reveal>
        <Link
          href="/#experience"
          className="group inline-flex items-center gap-2 rounded-full border border-glass-border bg-glass px-4 py-2 text-sm backdrop-blur-xl transition-colors hover:border-primary/50 hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          Flight log
        </Link>
      </Reveal>

      <header className="mt-10 sm:mt-14">
        <Reveal>
          <p className="hud text-primary">Case file · {exp.current ? "Active mission" : "Archived mission"}</p>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,8vw,5rem)] font-bold leading-[0.95] tracking-[-0.04em]">
            <ScrambleText text={exp.company} duration={900} />
          </h1>
          <p className="mt-4 text-lg text-primary sm:text-xl">{exp.title}</p>
        </Reveal>
        <Reveal delay={0.1} className="mt-6 flex flex-wrap gap-2">
          {[
            { Icon: MapPin, t: exp.location },
            { Icon: Calendar, t: exp.dates },
            { Icon: Briefcase, t: exp.type },
          ].map(({ Icon, t }) => (
            <span key={t} className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm">
              <Icon className="h-3.5 w-3.5 text-primary" /> {t}
            </span>
          ))}
        </Reveal>
      </header>

      <div className="mt-12 space-y-6 sm:mt-16 sm:space-y-8">
        {sections.map((s, i) => (
          <Reveal key={s.title} delay={0.03 * i}>
            <Section s={s} n={i + 1} />
          </Reveal>
        ))}
      </div>

      {next && next.slug !== exp.slug && (
        <Reveal className="mt-16">
          <Link
            href={`/${next.slug}`}
            className="group glass flex items-center justify-between gap-4 rounded-3xl p-6 transition-colors hover:border-primary/50 sm:p-8"
          >
            <span>
              <span className="hud text-muted-foreground">Next case file</span>
              <span className="mt-2 block font-display text-2xl font-semibold tracking-tight transition-colors group-hover:text-primary sm:text-3xl">
                {next.company}
              </span>
            </span>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:translate-x-1">
              <ArrowRight className="h-5 w-5" />
            </span>
          </Link>
        </Reveal>
      )}
    </article>
  );
}

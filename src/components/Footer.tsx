"use client";

import { ArrowUp } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/BrandIcons";
import { profile } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="relative mt-12 overflow-hidden border-t border-border/60">
      <div className="mx-auto max-w-6xl px-5 pt-14 sm:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="hud text-primary">End of transmission</p>
            <p className="mt-3 max-w-sm text-sm text-muted-foreground">
              Designed &amp; engineered by {profile.name}. Built with Next.js, Tailwind and Framer Motion.
            </p>
          </div>
          <div className="flex items-center gap-2">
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
                className="glass flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:text-primary"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground"
            >
              Back to orbit <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div
        aria-hidden
        className="pointer-events-none mt-10 select-none text-center font-display text-[11vw] font-bold leading-[0.8] tracking-[-0.06em] text-outline [mask-image:linear-gradient(to_bottom,#000_30%,transparent)]"
      >
        JOSHIKARAN
      </div>

      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 border-t border-border/60 px-5 py-5 sm:flex-row sm:px-8">
        <span className="hud text-[0.58rem] text-muted-foreground">© {new Date().getFullYear()} {profile.name}</span>
        <span className="hud text-[0.58rem] text-muted-foreground">
          Press <kbd className="rounded border border-border px-1">Ctrl</kbd> + <kbd className="rounded border border-border px-1">K</kbd> to navigate
        </span>
        <span className="hud text-[0.58rem] text-primary/60">Whatever you do, don&apos;t type 666</span>
      </div>
    </footer>
  );
}

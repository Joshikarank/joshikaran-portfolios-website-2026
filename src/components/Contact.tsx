"use client";

import { ArrowUpRight, Copy, Mail, Phone } from "lucide-react";
import Reveal from "@/components/fx/Reveal";
import Spotlight from "@/components/fx/Spotlight";
import Magnetic from "@/components/fx/Magnetic";
import { GithubIcon, LinkedinIcon } from "@/components/BrandIcons";
import { toast } from "@/components/Toaster";
import { profile } from "@/lib/data";

function Radar() {
  return (
    <div className="relative aspect-square w-full max-w-[280px]" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="absolute rounded-full border border-primary/20" style={{ inset: `${i * 12.5}%` }} />
      ))}
      <div className="absolute inset-0 rounded-full border border-primary/40" />
      <div className="absolute left-1/2 top-0 h-full w-px bg-primary/15" />
      <div className="absolute left-0 top-1/2 h-px w-full bg-primary/15" />
      <div
        className="absolute inset-0 animate-[spin_4s_linear_infinite] rounded-full"
        style={{ background: "conic-gradient(from 0deg, transparent 0deg, transparent 290deg, color-mix(in oklab, var(--primary) 55%, transparent) 360deg)" }}
      />
      {[
        { l: "64%", t: "30%", d: "0s" },
        { l: "28%", t: "62%", d: "1.3s" },
        { l: "70%", t: "70%", d: "2.6s" },
      ].map((b, i) => (
        <span key={i} className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2" style={{ left: b.l, top: b.t }}>
          <span className="absolute inset-0 animate-pulse-ring rounded-full bg-primary" style={{ animationDelay: b.d }} />
          <span className="absolute inset-0 rounded-full bg-primary" />
        </span>
      ))}
      <div className="absolute inset-[44%] rounded-full bg-primary shadow-[0_0_24px_var(--primary)]" />
    </div>
  );
}

export default function Contact() {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      toast("Email copied to clipboard");
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const channels = [
    { label: "LinkedIn", value: "in/joshikarank", href: profile.linkedin, Icon: LinkedinIcon },
    { label: "GitHub", value: "@Joshikarank", href: profile.github, Icon: GithubIcon },
    { label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}`, Icon: Phone },
  ];

  return (
    <section id="contact" className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
      <Reveal>
        <Spotlight className="overflow-hidden p-7 sm:p-12">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,var(--glow),transparent_70%)] blur-2xl" aria-hidden />
          <div className="relative grid items-center gap-12 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <div className="flex items-center gap-3">
                <span className="hud text-primary">{"// 05"}</span>
                <span className="h-px w-10 bg-gradient-to-r from-primary to-transparent" />
                <span className="hud text-muted-foreground">Contact</span>
              </div>
              <h2 className="mt-5 font-display text-[clamp(2.2rem,7vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.04em]">
                Have a role or project in mind? <span className="text-signal">Let&apos;s talk.</span>
              </h2>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
                I&apos;m open to backend, AI and full-stack roles, as well as freelance and collaboration opportunities. I&apos;ll get back to you promptly.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Magnetic>
                  <a
                    href={`mailto:${profile.email}`}
                    className="group inline-flex h-14 items-center gap-3 rounded-full bg-primary pl-6 pr-2 text-sm font-semibold text-primary-foreground shadow-[0_0_36px_-6px_var(--glow)]"
                  >
                    <Mail className="h-4 w-4" />
                    <span className="max-w-[60vw] truncate">{profile.email}</span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition-transform group-hover:rotate-45">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </a>
                </Magnetic>
                <button
                  onClick={copy}
                  className="glass inline-flex h-14 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-colors hover:border-primary/50 hover:text-primary"
                >
                  <Copy className="h-4 w-4" /> Copy email
                </button>
              </div>

              <div className="mt-10 grid gap-3 sm:grid-cols-3">
                {channels.map(({ label, value, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel="noreferrer"
                    className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-background/40 p-3.5 transition-all hover:-translate-y-0.5 hover:border-primary/50"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="hud block text-[0.55rem] text-muted-foreground">{label}</span>
                      <span className="block truncate text-sm font-medium">{value}</span>
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <div className="hidden justify-center lg:flex">
              <Radar />
            </div>
          </div>
        </Spotlight>
      </Reveal>
    </section>
  );
}

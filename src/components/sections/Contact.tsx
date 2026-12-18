"use client";

import { ArrowUpRight, Copy, Phone } from "lucide-react";
import Slot from "@/components/three/Slot";
import { HelloScene } from "@/components/three/lazy";
import { GithubIcon, LinkedinIcon } from "@/components/BrandIcons";
import { Magnetic, MaskLines, Reveal } from "@/components/motion";
import { toast } from "@/components/Toaster";
import { Serif } from "./SectionHead";
import { profile } from "@/lib/data";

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
    <section id="contact" className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-36">
      <Reveal className="flex items-center gap-3">
        <span className="label text-volt-ink">(07)</span>
        <span className="h-px w-12 bg-foreground/25" />
        <span className="label text-muted-foreground">Contact</span>
      </Reveal>

      <div className="relative mt-8 grid items-center gap-6 lg:grid-cols-[1.25fr_1fr]">
        <MaskLines
          as="h2"
          inView
          lines={["Let's build", "something that", <Serif key="s" className="text-volt-ink">scales.</Serif>]}
          className="font-display text-[clamp(3rem,9vw,8rem)] font-bold leading-[0.88] tracking-[-0.055em]"
        />
        <Slot className="h-[34vh] w-full lg:h-[46vh]" camera={{ position: [0, 0, 5], fov: 35 }} phone>
          <HelloScene />
        </Slot>
      </div>

      <Reveal className="mt-10 max-w-xl text-lg leading-relaxed text-muted-foreground">
        Open to backend, AI and full-stack roles — plus freelance and collaborations. I reply within a day.
      </Reveal>

      <Reveal delay={0.1} className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Magnetic strength={0.2}>
          <a
            href={`mailto:${profile.email}`}
            data-cursor="Write"
            className="group flex h-16 items-center gap-4 rounded-full bg-volt pl-7 pr-2 font-semibold text-[#0a0b05] transition-transform active:scale-[0.97]"
          >
            <span className="max-w-[62vw] truncate text-sm sm:text-base">{profile.email}</span>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0a0b05] text-volt transition-transform duration-500 group-hover:rotate-45">
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </a>
        </Magnetic>
        <button
          onClick={copy}
          className="inline-flex h-16 items-center justify-center gap-2 rounded-full border border-foreground/20 px-7 text-sm font-semibold transition-colors hover:border-foreground active:scale-[0.97]"
        >
          <Copy className="h-4 w-4" /> Copy email
        </button>
      </Reveal>

      <div className="mt-14 grid gap-3 sm:grid-cols-3">
        {channels.map(({ label, value, href, Icon }, i) => (
          <Reveal key={label} delay={0.05 * i}>
            <a
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-volt/60"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-foreground text-background transition-colors group-hover:bg-volt group-hover:text-[#0a0b05]">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="label block text-muted-foreground">{label}</span>
                  <span className="block truncate font-medium">{value}</span>
                </span>
              </span>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:rotate-45 group-hover:text-foreground" />
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

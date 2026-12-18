"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowUpRight, Command } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { EASE, scrollToId } from "@/components/motion";
import { navLinks, profile } from "@/lib/data";
import { cn } from "@/lib/utils";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const home = pathname === "/";
  const [active, setActive] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();

  // Hide when scrolling down, reveal when scrolling up.
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(y > 300 && y > prev && !open);
  });

  // Scroll-spy for the active section.
  useEffect(() => {
    if (!home) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    navLinks.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [home]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    if (!(home && scrollToId(id))) router.push(`/#${id}`);
  };

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4"
        animate={{ y: hidden ? "-120%" : "0%" }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <div
          className={cn(
            "mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-full pl-2 pr-1.5 transition-[background,border-color,box-shadow] duration-500",
            scrolled || open ? "glass shadow-[0_10px_40px_-20px_rgba(0,0,0,0.5)]" : "border border-transparent"
          )}
        >
          <Link href="/" onClick={() => setOpen(false)} className="group flex items-center gap-2.5 rounded-full pr-2" aria-label="Home">
            <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-foreground font-display text-sm font-bold text-background">
              <span className="transition-transform duration-500 group-hover:-translate-y-8">JK</span>
              <span className="absolute translate-y-8 text-volt transition-transform duration-500 group-hover:translate-y-0">✦</span>
            </span>
            <span className="hidden font-display text-[0.95rem] font-semibold tracking-tight sm:block">{profile.shortName}</span>
          </Link>

          <nav className="hidden items-center md:flex" aria-label="Primary">
            {navLinks.map((l) => (
              <button
                key={l.id}
                onClick={() => go(l.id)}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm transition-colors",
                  active === l.id ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active === l.id && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-volt" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                <span className="relative">{l.label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <button
              onClick={() => window.dispatchEvent(new Event("palette:open"))}
              className="hidden h-10 items-center gap-1.5 rounded-full px-3 text-xs text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground sm:flex"
              aria-label="Open command palette"
            >
              <Command className="h-3.5 w-3.5" /> K
            </button>
            <ThemeToggle />
            <a
              href={profile.resume}
              target="_blank"
              rel="noreferrer"
              className="group hidden h-10 items-center gap-1.5 rounded-full bg-foreground pl-4 pr-3 text-sm font-medium text-background transition-transform active:scale-[0.97] sm:flex"
            >
              Résumé
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
            </a>
            <button
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-foreground text-background md:hidden"
            >
              <motion.span className="absolute h-[1.5px] w-4 bg-current" animate={open ? { rotate: 45, y: 0 } : { rotate: 0, y: -3 }} />
              <motion.span className="absolute h-[1.5px] w-4 bg-current" animate={open ? { rotate: -45, y: 0 } : { rotate: 0, y: 3 }} />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col justify-between bg-background px-6 pb-10 pt-28 md:hidden"
            initial={{ clipPath: "circle(0% at 92% 6%)" }}
            animate={{ clipPath: "circle(150% at 92% 6%)" }}
            exit={{ clipPath: "circle(0% at 92% 6%)" }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <nav className="flex flex-col" aria-label="Mobile">
              {navLinks.map((l, i) => (
                <div key={l.id} className="overflow-hidden border-b border-line">
                  <motion.button
                    onClick={() => go(l.id)}
                    className="flex w-full items-baseline justify-between py-4 text-left font-display text-5xl font-semibold tracking-tight"
                    initial={{ y: "100%" }}
                    animate={{ y: "0%" }}
                    transition={{ duration: 0.7, ease: EASE, delay: 0.15 + i * 0.06 }}
                  >
                    {l.label}
                    <span className="label text-muted-foreground">0{i + 1}</span>
                  </motion.button>
                </div>
              ))}
            </nav>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="flex flex-wrap gap-2">
              {[
                { l: "Résumé", h: profile.resume },
                { l: "GitHub", h: profile.github },
                { l: "LinkedIn", h: profile.linkedin },
              ].map((x) => (
                <a key={x.l} href={x.h} target="_blank" rel="noreferrer" className="rounded-full border border-border px-4 py-2 text-sm">
                  {x.l} ↗
                </a>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

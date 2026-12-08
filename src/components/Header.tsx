"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, ChevronDown, Command, Menu, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import Sigil from "@/components/Sigil";
import { experiences, navLinks, profile } from "@/lib/data";
import { cn } from "@/lib/utils";

function useActiveSection(ids: string[], enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [ids, enabled]);
  return enabled ? active : null;
}

const ids = navLinks.map((l) => l.id);

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const active = useActiveSection(ids, isHome);
  const [open, setOpen] = useState(false);
  const [expOpen, setExpOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  // Close the mobile menu on route change (render-time state adjustment).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  const openPalette = () => window.dispatchEvent(new CustomEvent("palette:open"));

  return (
    <>
      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-primary shadow-[0_0_12px_var(--primary)]"
        style={{ scaleX: progress }}
      />

      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        <div
          className={cn(
            "mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl border px-3 py-2 transition-all duration-500 sm:px-4",
            scrolled || open
              ? "glass-strong border-glass-border shadow-[0_10px_40px_-20px_rgba(0,0,0,0.5)]"
              : "border-transparent bg-transparent"
          )}
        >
          <Link href="/" className="group flex items-center gap-2.5" aria-label="Home">
            <Sigil className="h-8 w-8" />
            <span className="font-display text-sm font-semibold tracking-tight">
              JOSHI<span className="text-primary">KARAN</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="relative hidden items-center gap-1 rounded-full border border-glass-border bg-glass p-1 backdrop-blur-xl md:flex">
            {navLinks.map((l) => {
              const isActive = active === l.id;
              const isExp = l.id === "experience";
              return (
                <div
                  key={l.id}
                  className="relative"
                  onMouseEnter={isExp ? () => setExpOpen(true) : undefined}
                  onMouseLeave={isExp ? () => setExpOpen(false) : undefined}
                >
                  <Link
                    href={`/#${l.id}`}
                    className={cn(
                      "relative flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[0.8rem] font-medium transition-colors",
                      isActive ? "text-primary-foreground" : "text-foreground/70 hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-10 rounded-full bg-primary shadow-[0_0_20px_var(--glow)]"
                        transition={{ type: "spring", stiffness: 400, damping: 34 }}
                      />
                    )}
                    {l.label}
                    {isExp && <ChevronDown className={cn("h-3 w-3 transition-transform", expOpen && "rotate-180")} />}
                  </Link>

                  {isExp && (
                    <AnimatePresence>
                      {expOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.98 }}
                          transition={{ duration: 0.18 }}
                          className="absolute left-1/2 top-full w-72 -translate-x-1/2 pt-3"
                        >
                          <div className="glass-strong overflow-hidden rounded-2xl p-1.5 shadow-2xl">
                            <p className="hud px-3 pb-1 pt-2 text-muted-foreground">Experience details</p>
                            {experiences.map((e) => (
                              <Link
                                key={e.slug}
                                href={`/${e.slug}`}
                                className="group/item flex items-center justify-between rounded-xl px-3 py-2.5 transition-colors hover:bg-primary/10"
                              >
                                <span>
                                  <span className="block text-sm font-medium">{e.company}</span>
                                  <span className="block text-xs text-muted-foreground">{e.title}</span>
                                </span>
                                <ArrowUpRight className="h-4 w-4 text-primary opacity-0 transition-all group-hover/item:translate-x-0.5 group-hover/item:opacity-100" />
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={openPalette}
              className="hidden items-center gap-1.5 rounded-full border border-glass-border bg-glass px-3 py-2 text-xs text-muted-foreground backdrop-blur-xl transition-colors hover:border-primary/40 hover:text-foreground lg:flex"
              aria-label="Open command palette"
            >
              <Command className="h-3.5 w-3.5" />
              <span className="font-mono">K</span>
            </button>
            <ThemeToggle />
            <button
              className="flex h-9 w-9 items-center justify-center rounded-full border border-glass-border bg-glass backdrop-blur-xl md:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-30 bg-background/80 backdrop-blur-2xl md:hidden"
            initial={{ clipPath: "circle(0% at calc(100% - 2.5rem) 2.5rem)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 2.5rem) 2.5rem)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 2.5rem) 2.5rem)" }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="flex h-full flex-col justify-between px-6 pb-10 pt-28">
              <nav className="flex flex-col">
                {navLinks.map((l, i) => (
                  <motion.div
                    key={l.id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link
                      href={`/#${l.id}`}
                      onClick={() => setOpen(false)}
                      className="group flex items-baseline gap-4 border-b border-border/60 py-4"
                    >
                      <span className="hud text-primary">0{i + 1}</span>
                      <span className="font-display text-3xl font-semibold tracking-tight transition-colors group-active:text-primary">
                        {l.label}
                      </span>
                    </Link>
                    {l.id === "experience" && (
                      <div className="flex gap-2 py-3 pl-9">
                        {experiences.map((e) => (
                          <Link
                            key={e.slug}
                            href={`/${e.slug}`}
                            onClick={() => setOpen(false)}
                            className="rounded-full border border-glass-border bg-glass px-3 py-1.5 text-xs"
                          >
                            {e.company}
                          </Link>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}
              </nav>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex items-center justify-between"
              >
                <span className="hud text-muted-foreground">{profile.location}</span>
                <a href={`mailto:${profile.email}`} className="hud text-primary">
                  Email me ↗
                </a>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

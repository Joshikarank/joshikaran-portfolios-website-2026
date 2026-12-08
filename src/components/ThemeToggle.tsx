"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark";

export function applyTheme(next: Theme, origin?: { x: number; y: number }) {
  const root = document.documentElement;
  const commit = () => {
    root.classList.toggle("dark", next === "dark");
    localStorage.setItem("theme", next);
  };

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // View Transitions API → circular reveal expanding from the click point.
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  if (!doc.startViewTransition || reduce) {
    commit();
    return;
  }
  const x = origin?.x ?? window.innerWidth - 40;
  const y = origin?.y ?? 40;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const vt = doc.startViewTransition(commit);
  vt.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 650, easing: "cubic-bezier(0.7, 0, 0.3, 1)", pseudoElement: "::view-transition-new(root)" }
    );
  });
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>("dark");
  useEffect(() => {
    // Re-assert the saved theme: Next can re-render <html> (e.g. on 404s) and drop the class
    // the inline head script added.
    const saved = localStorage.getItem("theme");
    document.documentElement.classList.toggle("dark", saved !== "light");
    const sync = () => setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return theme;
}

/** Eclipse-style switch: a red planet slides across the track; a moon shadow eclipses it in dark mode. */
export default function ThemeToggle({ className }: { className?: string }) {
  const theme = useTheme();
  const dark = theme === "dark";

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    applyTheme(dark ? "light" : "dark", { x: e.clientX, y: e.clientY });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      role="switch"
      aria-checked={dark}
      aria-label={`Switch to ${dark ? "light" : "dark"} mode`}
      className={cn(
        "relative flex h-9 w-16 shrink-0 items-center rounded-full border border-glass-border bg-glass px-1 backdrop-blur-xl transition-colors hover:border-primary/40",
        className
      )}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
        className={cn("relative h-7 w-7 overflow-hidden rounded-full", dark ? "ml-auto" : "ml-0")}
        style={{
          background: "radial-gradient(circle at 35% 30%, #ff8a95, var(--primary) 55%, #7a0614)",
          boxShadow: "0 0 18px var(--glow)",
        }}
      >
        <motion.span
          className="absolute inset-0 rounded-full bg-background"
          initial={false}
          animate={{ x: dark ? "38%" : "120%", y: dark ? "-28%" : "-60%", scale: dark ? 0.95 : 0.6 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
        />
      </motion.span>
    </button>
  );
}

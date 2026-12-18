"use client";

import { motion } from "framer-motion";
import { useThemeValue, type Theme } from "@/lib/client";
import { cn } from "@/lib/utils";

/** Switch theme; with View Transitions the new theme grows as a circle from `origin`. */
export function applyTheme(next: Theme, origin?: { x: number; y: number }) {
  const root = document.documentElement;
  const commit = () => {
    root.classList.toggle("dark", next === "dark");
    try {
      sessionStorage.setItem("theme", next);
    } catch {}
  };

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  if (!doc.startViewTransition || reduce) return commit();

  const x = origin?.x ?? window.innerWidth - 40;
  const y = origin?.y ?? 40;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  doc.startViewTransition(commit).ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 750, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" }
    );
  });
}

/** Sun ↔ moon morph: the moon's bite slides in while the rays retract. */
export default function ThemeToggle({ className }: { className?: string }) {
  const theme = useThemeValue();
  const dark = theme === "dark";
  const spring = { type: "spring", stiffness: 260, damping: 22 } as const;

  return (
    <button
      type="button"
      aria-label={`Switch to ${dark ? "light" : "dark"} theme`}
      data-cursor={dark ? "Light" : "Dark"}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        applyTheme(dark ? "light" : "dark", { x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      className={cn(
        "relative flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-foreground/5 active:scale-95",
        className
      )}
    >
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
        <mask id="moon-bite">
          <rect width="24" height="24" fill="white" />
          <motion.circle r="7" fill="black" initial={false} animate={{ cx: dark ? 17 : 30, cy: dark ? 7 : -6 }} transition={spring} />
        </mask>
        <motion.circle
          cx="12"
          cy="12"
          fill="currentColor"
          stroke="none"
          mask="url(#moon-bite)"
          initial={false}
          animate={{ r: dark ? 8 : 4.5 }}
          transition={spring}
        />
        <motion.g initial={false} animate={{ opacity: dark ? 0 : 1, rotate: dark ? -90 : 0, scale: dark ? 0.4 : 1 }} transition={spring} style={{ originX: "50%", originY: "50%" }}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="12" y1="2.5" x2="12" y2="4.5" transform={`rotate(${a} 12 12)`} />
          ))}
        </motion.g>
      </svg>
    </button>
  );
}

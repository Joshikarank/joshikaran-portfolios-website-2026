import { cn } from "@/lib/utils";

/** Logo mark: a red world with a tilted orbit and a satellite. */
export default function Sigil({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-block", className)}>
      <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden>
        <defs>
          <radialGradient id="sigil-core" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#ff8a95" />
            <stop offset="55%" stopColor="var(--primary)" />
            <stop offset="100%" stopColor="#5a0410" />
          </radialGradient>
        </defs>
        <circle cx="20" cy="20" r="9" fill="url(#sigil-core)" />
        <g className="origin-center animate-[spin_9s_linear_infinite] group-hover:animate-[spin_2.5s_linear_infinite]">
          <ellipse
            cx="20" cy="20" rx="18" ry="6.5"
            fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1"
            transform="rotate(-24 20 20)"
          />
          <circle cx="36.4" cy="12.7" r="1.8" fill="currentColor" />
        </g>
      </svg>
    </span>
  );
}

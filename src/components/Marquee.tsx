import { skillGroups } from "@/lib/data";

const items = skillGroups.flatMap((g) => g.items);

/** Infinite tech ticker between hero and content. Pauses on hover. */
export default function Marquee() {
  const row = [...items, ...items];
  return (
    <div className="relative border-y border-border/60 bg-glass py-5 backdrop-blur-md">
      <div className="group mask-fade-x flex overflow-hidden">
        <div className="flex shrink-0 animate-marquee items-center gap-10 pr-10 group-hover:[animation-play-state:paused]">
          {row.map((t, i) => (
            <span key={i} className="flex items-center gap-10 whitespace-nowrap font-display text-lg font-medium tracking-tight text-foreground/70 sm:text-xl">
              {t}
              <span className="text-primary" aria-hidden>✦</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

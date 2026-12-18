import type { ReactNode } from "react";
import { MaskLines, Reveal } from "@/components/motion";
import { cn } from "@/lib/utils";

/** "(01) ── About" kicker followed by a large masked headline. */
export default function SectionHead({
  index,
  label,
  lines,
  className,
  aside,
}: {
  index: string;
  label: string;
  lines: ReactNode[];
  className?: string;
  aside?: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-8 md:flex-row md:items-end md:justify-between", className)}>
      <div>
        <Reveal className="flex items-center gap-3">
          <span className="label text-volt-ink">({index})</span>
          <span className="h-px w-12 bg-foreground/25" />
          <span className="label text-muted-foreground">{label}</span>
        </Reveal>
        <MaskLines
          as="h2"
          inView
          lines={lines}
          className="mt-6 font-display text-[clamp(2.6rem,7vw,6rem)] font-semibold leading-[0.92] tracking-[-0.045em]"
        />
      </div>
      {aside && <Reveal delay={0.2} className="max-w-sm text-muted-foreground md:pb-3">{aside}</Reveal>}
    </div>
  );
}

/** Instrument Serif italic accent used inside display headlines. */
export function Serif({ children, className }: { children: ReactNode; className?: string }) {
  return <em className={cn("font-serif font-normal italic tracking-[-0.02em]", className)}>{children}</em>;
}

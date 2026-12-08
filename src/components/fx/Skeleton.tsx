import { cn } from "@/lib/utils";

/** Shimmering placeholder block. */
export default function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("shimmer rounded-xl", className)} />;
}

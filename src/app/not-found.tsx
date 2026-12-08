import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-[80svh] flex-col items-center justify-center px-6 pt-24 text-center">
      <p className="hud text-primary">Error 404 · Signal lost</p>
      <h1 className="mt-6 font-display text-[clamp(5rem,26vw,14rem)] font-bold leading-none tracking-[-0.06em] text-outline">
        4<span className="text-primary [-webkit-text-stroke:0]">0</span>4
      </h1>
      <p className="mt-4 max-w-md text-muted-foreground">
        This coordinate drifted out of range. Nothing is transmitting from here.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_0_30px_-4px_var(--glow)]"
      >
        <ArrowLeft className="h-4 w-4" /> Return to base
      </Link>
    </section>
  );
}

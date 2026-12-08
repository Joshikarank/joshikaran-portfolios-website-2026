"use client";

import { useRef, type ComponentProps, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

type Props = ComponentProps<"div"> & {
  /** subtle 3D tilt toward the pointer (fine pointers only) */
  tilt?: boolean;
};

/**
 * Glass panel whose border and surface light up where the pointer is.
 * Writes --mx / --my CSS vars; no React re-renders on move.
 */
export default function Spotlight({ className, children, tilt = false, ...rest }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
    el.style.setProperty("--spot-opacity", "1");
    if (tilt) {
      const rx = ((y / r.height) - 0.5) * -6;
      const ry = ((x / r.width) - 0.5) * 6;
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    }
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--spot-opacity", "0");
    if (tilt) el.style.transform = "";
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn(
        "group/spot glass spotlight-border relative overflow-hidden rounded-3xl transition-[transform,box-shadow] duration-500 ease-out will-change-transform",
        className
      )}
      {...rest}
    >
      {/* surface glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-500"
        style={{
          opacity: "var(--spot-opacity, 0)",
          background:
            "radial-gradient(500px circle at var(--mx, 50%) var(--my, 0%), color-mix(in oklab, var(--primary) 9%, transparent), transparent 40%)",
        }}
      />
      {children}
    </div>
  );
}

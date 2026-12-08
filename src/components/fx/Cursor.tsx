"use client";

import { useEffect, useRef } from "react";

/** Red targeting reticle that trails the mouse and locks onto interactive elements. Desktop only. */
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce || !ring.current || !dot.current) return;

    const r = ring.current;
    const d = dot.current;
    r.style.opacity = "1";
    d.style.opacity = "1";
    const pos = { x: -100, y: -100, rx: -100, ry: -100 };
    let raf = 0;

    const move = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      d.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%, -50%)`;
      const target = (e.target as HTMLElement | null)?.closest("a, button, [role=button], input, textarea, [data-cursor]");
      r.dataset.active = target ? "1" : "0";
    };
    const loop = () => {
      pos.rx += (pos.x - pos.rx) * 0.18;
      pos.ry += (pos.y - pos.ry) * 0.18;
      r.style.transform = `translate(${pos.rx}px, ${pos.ry}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    const leave = () => {
      r.style.opacity = "0";
      d.style.opacity = "0";
    };
    const enter = () => {
      r.style.opacity = "1";
      d.style.opacity = "1";
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    document.addEventListener("pointerenter", enter);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.removeEventListener("pointerenter", enter);
    };
  }, []);

  return (
    <>
      <div
        ref={ring}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[90] hidden h-8 w-8 rounded-full border border-primary/60 opacity-0 transition-[width,height,background-color,border-color] duration-300 data-[active=1]:h-14 data-[active=1]:w-14 data-[active=1]:border-primary data-[active=1]:bg-primary/10 [@media(pointer:fine)]:block"
      >
        <span className="absolute left-1/2 top-0 h-1.5 w-px -translate-x-1/2 bg-primary" />
        <span className="absolute bottom-0 left-1/2 h-1.5 w-px -translate-x-1/2 bg-primary" />
        <span className="absolute left-0 top-1/2 h-px w-1.5 -translate-y-1/2 bg-primary" />
        <span className="absolute right-0 top-1/2 h-px w-1.5 -translate-y-1/2 bg-primary" />
      </div>
      <div
        ref={dot}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[91] hidden h-1.5 w-1.5 rounded-full bg-primary opacity-0 [@media(pointer:fine)]:block"
      />
    </>
  );
}

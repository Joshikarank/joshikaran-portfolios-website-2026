"use client";

import { useEffect, useRef } from "react";
import { RotateCw } from "lucide-react";
import { Reveal } from "@/components/motion";
import SectionHead, { Serif } from "./SectionHead";
import { skillGroups } from "@/lib/data";
import { reducedMotion } from "@/lib/client";

const ALL = skillGroups.flatMap((g) =>
  g.items.map((name) => ({ name, group: g.key })),
);
const HOT = new Set([
  "Claude Code",
  "Python",
  "TypeScript",
  "FastAPI",
  "NestJS",
  "RAG",
  "Elasticsearch",
  "Redis",
  "Docker",
  "FAISS",
  "PostgreSQL",
]);

/**
 * A sphere of skills in plain CSS 3D: points on a Fibonacci sphere, rotated
 * every frame and projected by hand. Drag to spin; it keeps its momentum.
 * The "Spin it" button flicks it like a fidget toy — taps stack up speed.
 */
function SkillGlobe() {
  const box = useRef<HTMLDivElement>(null);
  const tags = useRef<(HTMLSpanElement | null)[]>([]);
  const kick = useRef<() => void>(() => {});
  const icon = useRef<SVGSVGElement>(null);
  const rpm = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const n = ALL.length;
    const pts = ALL.map((_, i) => {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const phi = i * Math.PI * (3 - Math.sqrt(5));
      return [Math.cos(phi) * r, y, Math.sin(phi) * r];
    });
    let ax = 0.3;
    let ay = 0;
    let vx = 0;
    let vy = reducedMotion() ? 0 : 0.004;
    let drag: { x: number; y: number } | null = null;
    let raf = 0;
    let visible = true;
    let iconAngle = 0;
    let shown = -1;

    // Each tap adds spin (capped), plus a little wobble so it feels physical.
    kick.current = () => {
      const dir = vy < 0 ? -1 : 1;
      vy = dir * Math.min(0.5, Math.abs(vy) + 0.11);
      vx += (Math.random() - 0.5) * 0.05;
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      if (!drag) {
        vx *= 0.95;
        // Toy friction: slows gently while fast, then settles to the idle drift.
        vy +=
          ((reducedMotion() ? 0 : 0.004) - vy) *
          (Math.abs(vy) > 0.05 ? 0.008 : 0.02);
      }
      ax += vx;
      ay += vy;
      // Ease the tilt back so a wobble doesn't leave the globe upside down.
      if (!drag) {
        const rest = 0.3 + Math.PI * 2 * Math.round((ax - 0.3) / (Math.PI * 2));
        ax += (rest - ax) * 0.01;
      }

      iconAngle += vy * 57.3 * 3;
      if (icon.current)
        icon.current.style.transform = `rotate(${iconAngle}deg)`;
      const r = Math.round(Math.abs(vy) * 573); // rad/frame @60fps → rev/min
      if (rpm.current && r !== shown) {
        shown = r;
        rpm.current.textContent = String(r).padStart(3, "0");
      }
      // Narrow screens need room for the chip widths at the sphere's edge.
      const R = el.clientWidth * (el.clientWidth < 480 ? 0.33 : 0.43);
      const [sx, cx, sy, cy] = [
        Math.sin(ax),
        Math.cos(ax),
        Math.sin(ay),
        Math.cos(ay),
      ];
      pts.forEach(([x, y, z], i) => {
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        const s = (z2 + 2) / 3;
        const t = tags.current[i];
        if (!t) return;
        t.style.transform = `translate(-50%, -50%) translate3d(${x1 * R}px, ${y2 * R}px, 0) scale(${0.55 + s * 0.6})`;
        t.style.opacity = String(0.15 + s * 0.85);
        t.style.zIndex = String(Math.round(s * 100));
        t.style.filter = s < 0.45 ? `blur(${(0.45 - s) * 4}px)` : "none";
      });
    };
    raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      vy = (e.clientX - drag.x) * 0.0035;
      vx = -(e.clientY - drag.y) * 0.0035;
      drag = { x: e.clientX, y: e.clientY };
    };
    const up = () => (drag = null);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div>
      <div
        ref={box}
        data-cursor="Drag"
        className="relative mx-auto aspect-square w-full max-w-[520px] cursor-grab touch-pan-y select-none active:cursor-grabbing"
        aria-label="Skills globe"
      >
        <div
          aria-hidden
          className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle,var(--glow),transparent_70%)] blur-2xl"
        />
        <div
          aria-hidden
          className="absolute inset-[8%] rounded-full border border-dashed border-line"
        />
        <div
          aria-hidden
          className="absolute inset-[28%] rounded-full border border-line"
        />
        {ALL.map((s, i) => (
          <span
            key={s.name}
            ref={(el) => void (tags.current[i] = el)}
            className={`absolute left-1/2 top-1/2 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium sm:text-[0.8rem] will-change-transform ${
              HOT.has(s.name)
                ? "bg-volt text-[#0a0b05]"
                : "border border-line bg-card text-foreground"
            }`}
          >
            {s.name}
          </span>
        ))}
      </div>
      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => kick.current()}
          data-cursor="Spin"
          className="group inline-flex items-center gap-2.5 rounded-full border border-line bg-card px-5 py-2.5 text-sm font-medium transition-[transform,border-color,background-color] duration-200 hover:border-foreground/30 active:scale-95"
        >
          <span className="grid size-7 place-items-center rounded-full bg-volt text-[#0a0b05]">
            <RotateCw ref={icon} className="size-4" strokeWidth={2.5} />
          </span>
          Spin it
        </button>
        <span className="label tabular-nums text-muted-foreground" aria-hidden>
          <span ref={rpm} className="text-foreground">
            002
          </span>{" "}
          rpm
        </span>
      </div>
    </div>
  );
}

export default function Stack() {
  return (
    <section
      id="skills"
      className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-36"
    >
      <SectionHead
        index="05"
        label="Stack"
        lines={[
          "Tools I reach",
          <>
            for, <Serif className="text-volt-ink">daily.</Serif>
          </>,
        ]}
        aside="Highlighted chips are the ones I use in production every week. Drag the globe, or hit spin and flick it like a toy."
      />

      <div className="mt-14 grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
        {/* The globe animates every frame: desktop only. Phones get the grouped list below. */}
        <Reveal className="hidden md:block">
          <SkillGlobe />
        </Reveal>
        <ul className="divide-y divide-line border-y border-line">
          {skillGroups.map((g, i) => (
            <Reveal
              as="li"
              key={g.key}
              delay={i * 0.05}
              className="group grid grid-cols-[3rem_1fr] gap-4 py-5"
            >
              <span className="label pt-1 text-muted-foreground transition-colors group-hover:text-volt-ink">
                0{i + 1}
              </span>
              <div>
                <p className="font-display text-xl font-semibold tracking-tight">
                  {g.title}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {g.items.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-line px-3 py-1 text-xs text-muted-foreground transition-colors duration-300 group-hover:border-foreground/25 group-hover:text-foreground"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

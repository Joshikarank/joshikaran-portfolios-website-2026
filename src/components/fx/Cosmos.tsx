"use client";

import { useEffect, useRef } from "react";

type Star = { x: number; y: number; z: number; r: number; tw: number; red: boolean };
type Meteor = { x: number; y: number; vx: number; vy: number; life: number };

/**
 * Fixed full-viewport star field: three parallax depths, cursor + scroll drift,
 * twinkle, occasional meteors. Re-tints itself when the theme class changes.
 */
export default function Cosmos() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);

    let w = 0;
    let h = 0;
    let stars: Star[] = [];
    const meteors: Meteor[] = [];
    let dark = document.documentElement.classList.contains("dark");
    let raf = 0;
    let running = true;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollY = window.scrollY;

    const build = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const density = coarse ? 5200 : 3600;
      const count = Math.min(420, Math.floor((w * h) / density));
      stars = Array.from({ length: count }, () => {
        const z = Math.random();
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          z,
          r: 0.3 + z * 1.3,
          tw: Math.random() * Math.PI * 2,
          red: Math.random() < 0.09,
        };
      });
    };

    const spawnMeteor = () => {
      const fromLeft = Math.random() < 0.5;
      meteors.push({
        x: fromLeft ? Math.random() * w * 0.5 : w * 0.5 + Math.random() * w * 0.5,
        y: Math.random() * h * 0.35,
        vx: (fromLeft ? 1 : -1) * (7 + Math.random() * 5),
        vy: 3 + Math.random() * 3,
        life: 1,
      });
    };

    let t = 0;
    const draw = () => {
      t += 0.016;
      ctx.clearRect(0, 0, w, h);
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;

      const base = dark ? "255,244,242" : "28,14,16";
      const red = dark ? "255,60,78" : "220,15,42";

      for (const s of stars) {
        const depth = 0.15 + s.z * 0.85;
        let x = s.x + mouse.x * depth * 18;
        let y = s.y + mouse.y * depth * 18 - scrollY * depth * 0.08;
        x = ((x % w) + w) % w;
        y = ((y % h) + h) % h;
        const twinkle = reduced ? 1 : 0.55 + Math.sin(t * (0.6 + s.z * 1.6) + s.tw) * 0.45;
        const alpha = (dark ? 0.25 + s.z * 0.75 : 0.12 + s.z * 0.4) * twinkle;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${s.red ? red : base},${alpha})`;
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (s.red && s.z > 0.7 && dark) {
          ctx.beginPath();
          ctx.fillStyle = `rgba(${red},${alpha * 0.18})`;
          ctx.arc(x, y, s.r * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reduced && Math.random() < 0.004 && meteors.length < 2) spawnMeteor();
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life -= 0.012;
        const tail = 14;
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * tail, m.y - m.vy * tail);
        grad.addColorStop(0, `rgba(${red},${m.life})`);
        grad.addColorStop(1, `rgba(${red},0)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * tail, m.y - m.vy * tail);
        ctx.stroke();
        if (m.life <= 0 || m.x < -200 || m.x > w + 200 || m.y > h + 200) meteors.splice(i, 1);
      }

      if (running && !reduced) raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / w - 0.5) * -2;
      mouse.ty = (e.clientY / h - 0.5) * -2;
    };
    const onScroll = () => {
      scrollY = window.scrollY;
      if (reduced) draw();
    };
    const onResize = () => {
      build();
      if (reduced) draw();
    };
    const onVisibility = () => {
      running = document.visibilityState === "visible";
      cancelAnimationFrame(raf);
      if (running && !reduced) raf = requestAnimationFrame(draw);
    };
    const themeObserver = new MutationObserver(() => {
      dark = document.documentElement.classList.contains("dark");
      if (reduced) draw();
    });

    build();
    draw();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    if (!coarse) window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
      themeObserver.disconnect();
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Nebula washes */}
      <div className="absolute -top-[20%] left-1/2 h-[70vh] w-[110vw] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,var(--glow),transparent)] opacity-70 blur-3xl dark:opacity-90" />
      <div className="absolute -right-[15%] top-[35%] h-[60vh] w-[50vw] rounded-full bg-[radial-gradient(closest-side,rgba(220,15,42,0.10),transparent)] blur-3xl dark:bg-[radial-gradient(closest-side,rgba(255,43,64,0.14),transparent)]" />
      <div className="absolute -left-[20%] bottom-[-10%] h-[55vh] w-[55vw] rounded-full bg-[radial-gradient(closest-side,rgba(120,10,25,0.08),transparent)] blur-3xl dark:bg-[radial-gradient(closest-side,rgba(140,10,30,0.25),transparent)]" />
      <div className="absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_at_top,#000_20%,transparent_70%)]" />
      <canvas ref={canvasRef} className="absolute inset-0" />
    </div>
  );
}

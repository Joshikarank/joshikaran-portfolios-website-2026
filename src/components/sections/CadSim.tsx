"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Power, Volume2, VolumeX } from "lucide-react";
import Slot from "@/components/three/Slot";
import { GearboxScene } from "@/components/three/lazy";
import { FlatGearbox } from "@/components/flat/Flat";
import { Reveal } from "@/components/motion";
import SectionHead, { Serif } from "./SectionHead";
import { cadSim } from "@/lib/data";
import {
  MAX_RPM,
  RATIOS,
  REDLINE,
  IDLE,
  brakeKw,
  createSim,
  kmh,
  outputRpm,
  powerKw,
  setBrake,
  setRev,
  shift,
  step,
  toggleEngine,
  type Sim,
} from "@/lib/gearbox";

/* ─────────── Tachometer geometry ─────────── */
const SWEEP = 240; // degrees
const START = -120;
const rpmAngle = (rpm: number) => START + (Math.min(rpm, MAX_RPM) / MAX_RPM) * SWEEP;
function arc(r: number, a0: number, a1: number) {
  const p = (a: number) => {
    const t = ((a - 90) * Math.PI) / 180;
    return `${60 + r * Math.cos(t)} ${60 + r * Math.sin(t)}`;
  };
  return `M ${p(a0)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p(a1)}`;
}

/* ─────────── Engine sound (Web Audio, off until the visitor turns it on) ─────────── */
type Audio = { ctx: AudioContext; osc: OscillatorNode; sub: OscillatorNode; filter: BiquadFilterNode; gain: GainNode };
function startAudio(): Audio {
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const sub = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  osc.type = "sawtooth";
  sub.type = "square";
  filter.type = "lowpass";
  filter.Q.value = 5;
  gain.gain.value = 0;
  osc.connect(filter);
  sub.connect(filter);
  filter.connect(gain).connect(ctx.destination);
  osc.start();
  sub.start();
  return { ctx, osc, sub, filter, gain };
}

/** The playable gearbox: 3D simulation + live gauges + controls. */
function Playground() {
  // One mutable simulation object for the lifetime of the card, shared with the 3D scene.
  const [sim] = useState<Sim>(createSim);
  const box = useRef<HTMLDivElement>(null);
  const needle = useRef<SVGGElement>(null);
  const rpmText = useRef<HTMLSpanElement>(null);
  const speedText = useRef<HTMLSpanElement>(null);
  const gearText = useRef<HTMLSpanElement>(null);
  const hints = useRef<(HTMLParagraphElement | null)[]>([]);
  const stats = useRef<(HTMLSpanElement | null)[]>([]);
  const redZone = useRef<SVGPathElement>(null);
  const hovered = useRef(false);
  const touched = useRef(false);
  const audio = useRef<Audio | null>(null);
  const [sound, setSound] = useState(false);
  const [revving, setRevving] = useState(false);
  const [braking, setBraking] = useState(false);
  const [engine, setEngine] = useState<Sim["engine"]>("off");
  const revved = useRef(false);

  const rev = (on: boolean) => {
    setRev(sim, on);
    if (on) touched.current = true;
    if (on && sim.engine === "running") revved.current = true;
    setRevving(on);
  };
  const brake = (on: boolean) => {
    setBrake(sim, on);
    if (on) touched.current = true;
    setBraking(on);
  };
  const ignition = () => {
    touched.current = true;
    toggleEngine(sim);
  };
  const gearShift = (dir: 1 | -1) => {
    touched.current = true;
    shift(sim, dir);
  };

  // Simulation + HUD loop (DOM is written directly: no React re-render per frame).
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let visible = true;
    let shownGear = -1;
    let shownHint = "";
    let shownEngine: Sim["engine"] = sim.engine;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (box.current) io.observe(box.current);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = (now - last) / 1000;
      last = now;
      if (!visible) return;
      step(sim, dt);

      needle.current?.setAttribute("transform", `rotate(${rpmAngle(Math.max(0, sim.rpmAvg))} 60 60)`);
      if (sim.engine !== shownEngine) {
        shownEngine = sim.engine;
        setEngine(sim.engine);
      }
      if (rpmText.current) rpmText.current.textContent = Math.max(0, Math.round(sim.rpmAvg / 10) * 10) + "";
      if (speedText.current) speedText.current.textContent = String(Math.round(kmh(sim)));
      redZone.current?.setAttribute("opacity", sim.limiter > 0 ? "1" : "0.55");
      if (gearText.current && shownGear !== sim.gear) {
        shownGear = sim.gear;
        gearText.current.textContent = sim.gear ? String(sim.gear) : "N";
        gearText.current.animate([{ transform: "scale(1.35)", opacity: 0.4 }, { transform: "scale(1)", opacity: 1 }], {
          duration: 260,
          easing: "cubic-bezier(.2,.8,.2,1)",
        });
      }
      const [ratio, torque, power, out] = stats.current;
      if (ratio) ratio.textContent = sim.gear ? `${RATIOS[sim.gear].toFixed(2)} : 1` : "neutral";
      if (torque) torque.textContent = `${Math.round(sim.torque)} N·m`;
      if (power) power.textContent = `${Math.round(powerKw(sim))} kW`;
      if (out) out.textContent = `${Math.round(outputRpm(sim))} rpm`;

      // Shift advisor + guidance.
      let h = "";
      const off = sim.engine === "off";
      if (sim.blocked > 0) h = "⚠ Downshift refused: it would over-rev the engine";
      else if (sim.braking && sim.speed > 0.3) h = `Braking · ${Math.round(brakeKw(sim))} kW turning into heat`;
      else if (sim.engine === "cranking") h = "Cranking…";
      else if (off && sim.rev) h = "Engine is off · press ⏻ to start it";
      else if (off && sim.rpm > 120) h = "Engine off · spinning down";
      else if (off) h = "Press ⏻ to start the engine";
      else if (!revved.current && sim.gear === 0) h = "Running · hold REV, then shift ▲ into 1st";
      else if (sim.gear > 0 && sim.gear < 4 && sim.rpm > 6300) h = "Shift ▲ now";
      else if (sim.gear === 4 && sim.rpm > 6600) h = "Top gear · on the limiter";
      else if (sim.gear === 0 && sim.rev) h = "Neutral · free-revving. Shift ▲ into 1st";
      if (h !== shownHint) {
        shownHint = h;
        // Two placements: over the 3D on larger screens, above the controls on phones.
        hints.current.forEach((el) => {
          if (!el) return;
          el.textContent = h || "\u00a0";
          el.style.opacity = h ? "1" : "0";
        });
      }

      const a = audio.current;
      if (a) {
        const t = a.ctx.currentTime;
        const rpm = Math.max(0, sim.rpm);
        // Cranking: the starter's whir. Off: the note dies away with the spin-down.
        const f = sim.engine === "cranking" ? 120 + rpm * 0.25 : 28 + (rpm / 60) * 2;
        a.osc.frequency.setTargetAtTime(f, t, 0.03);
        a.sub.frequency.setTargetAtTime(f / 2, t, 0.03);
        a.filter.frequency.setTargetAtTime(260 + sim.throttle * 2000 + rpm * 0.12, t, 0.05);
        const level =
          sim.engine === "running"
            ? sim.limiter > 0
              ? 0.015
              : 0.035 + sim.throttle * 0.05
            : sim.engine === "cranking"
              ? 0.03
              : 0.035 * Math.min(1, rpm / IDLE);
        a.gain.gain.setTargetAtTime(level, t, 0.04);
      }
    };
    raf = requestAnimationFrame(frame);

    // Keyboard: only while the pointer is over the simulation, so page scrolling keeps working.
    const press = (on: boolean) => {
      setRev(sim, on);
      if (on) touched.current = true;
      setRevving(on);
    };
    const stop = (on: boolean) => {
      setBrake(sim, on);
      if (on) touched.current = true;
      setBraking(on);
    };
    const key = () => {
      touched.current = true;
      toggleEngine(sim);
    };
    const nudge = (dir: 1 | -1) => {
      touched.current = true;
      shift(sim, dir);
    };
    const keys = (e: KeyboardEvent, down: boolean) => {
      if (!hovered.current) return;
      const k = e.key.toLowerCase();
      if (k === "w" || k === "arrowup") {
        e.preventDefault();
        if (!e.repeat) press(down);
      } else if (k === "s" || k === "arrowdown") {
        e.preventDefault();
        if (!e.repeat) stop(down);
      } else if (down && (k === "e" || k === "arrowright")) {
        e.preventDefault();
        nudge(1);
      } else if (down && k === "i" && !e.repeat) {
        key();
      } else if (down && (k === "q" || k === "arrowleft")) {
        e.preventDefault();
        nudge(-1);
      }
    };
    const kd = (e: KeyboardEvent) => keys(e, true);
    const ku = (e: KeyboardEvent) => keys(e, false);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }, [sim]);

  useEffect(() => () => void audio.current?.ctx.close(), []);

  const toggleSound = () => {
    if (!audio.current) audio.current = startAudio();
    const on = !sound;
    if (on) void audio.current.ctx.resume();
    else void audio.current.ctx.suspend();
    setSound(on);
  };

  return (
    <div
      ref={box}
      className="relative order-first hidden flex-col md:flex lg:order-none"
      onPointerEnter={() => (hovered.current = true)}
      onPointerLeave={() => {
        hovered.current = false;
        rev(false);
        brake(false);
      }}
    >
      {/* 3D simulation + HUD */}
      <div className="relative h-[340px] sm:h-[420px] lg:min-h-[470px] lg:flex-1">
        <div aria-hidden className="absolute inset-0 bg-dots opacity-60" />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_45%_45%,var(--glow),transparent_62%)]" />
        <Slot className="absolute inset-0" camera={{ position: [1.6, 1.7, 6.6], fov: 33 }}>
          <GearboxScene sim={sim} />
        </Slot>

        <div className="pointer-events-none absolute inset-0 z-30 p-4 sm:p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="label flex items-center gap-2 text-foreground">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-volt opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-volt" />
                </span>
                Live simulation
              </p>
              <p className="label mt-1.5 text-muted-foreground">2-cyl · 4-speed · constant mesh</p>
            </div>
            <div className="text-right">
              <p className="label text-muted-foreground">Gear</p>
              <span ref={gearText} className="block font-display text-5xl font-bold leading-none text-volt-ink sm:text-6xl">
                N
              </span>
            </div>
          </div>

          <p
            ref={(el) => void (hints.current[0] = el)}
            aria-live="polite"
            className="label absolute left-1/2 top-[4.6rem] hidden -translate-x-1/2 whitespace-nowrap rounded-full border border-line bg-background/80 px-3 py-1.5 text-foreground backdrop-blur transition-opacity duration-300 sm:block"
          >
            Press ⏻ to start the engine
          </p>

          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between sm:inset-x-5 sm:bottom-5">
            {/* Tachometer */}
            <div className="relative h-[104px] w-[104px] sm:h-[120px] sm:w-[120px]">
              <svg viewBox="0 0 120 120" className="h-full w-full">
                <path d={arc(50, START, START + SWEEP)} className="stroke-line" strokeWidth="6" fill="none" strokeLinecap="round" />
                <path
                  ref={redZone}
                  d={arc(50, rpmAngle(REDLINE), START + SWEEP)}
                  className="stroke-ember"
                  strokeWidth="6"
                  fill="none"
                  opacity="0.55"
                />
                {Array.from({ length: 9 }, (_, i) => {
                  const a = ((rpmAngle(i * 1000) - 90) * Math.PI) / 180;
                  return (
                    <line
                      key={i}
                      x1={60 + 40 * Math.cos(a)}
                      y1={60 + 40 * Math.sin(a)}
                      x2={60 + 44 * Math.cos(a)}
                      y2={60 + 44 * Math.sin(a)}
                      className="stroke-muted-foreground"
                      strokeWidth="1.5"
                    />
                  );
                })}
                <g ref={needle} transform={`rotate(${rpmAngle(850)} 60 60)`}>
                  <line x1="60" y1="60" x2="60" y2="16" className="stroke-volt-ink" strokeWidth="2.5" strokeLinecap="round" />
                </g>
                <circle cx="60" cy="60" r="4" className="fill-foreground" />
              </svg>
              <div className="absolute inset-x-0 bottom-1 text-center">
                <span ref={rpmText} className="font-mono text-sm font-medium tabular-nums">
                  850
                </span>
                <span className="label ml-1 text-muted-foreground">rpm</span>
              </div>
            </div>
            {/* Speed */}
            <div className="text-right">
              <span ref={speedText} className="font-display text-5xl font-semibold tabular-nums leading-none tracking-tight sm:text-6xl">
                0
              </span>
              <span className="label ml-1.5 text-muted-foreground">km/h</span>
            </div>
          </div>
        </div>
      </div>

      {/* Parameters + controls */}
      <div className="border-t border-line p-4 sm:p-5">
        <p
          ref={(el) => void (hints.current[1] = el)}
          aria-hidden
          className="label mb-3 text-volt-ink transition-opacity duration-300 sm:hidden"
        >
          Press ⏻ to start the engine
        </p>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
          {["Ratio", "Torque", "Power", "Output shaft"].map((label, i) => (
            <div key={label}>
              <dt className="label text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-mono text-sm tabular-nums">
                <span ref={(el) => void (stats.current[i] = el)}>—</span>
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 flex select-none flex-wrap items-stretch gap-2 sm:flex-nowrap">
          <button
            type="button"
            onClick={ignition}
            aria-label={engine === "off" ? "Start engine" : "Stop engine"}
            aria-pressed={engine !== "off"}
            className={`relative grid h-14 flex-1 shrink-0 place-items-center sm:w-14 sm:flex-none rounded-2xl border transition active:scale-95 ${
              engine === "running"
                ? "border-volt bg-volt/15 text-volt-ink shadow-[0_0_24px_var(--glow)]"
                : engine === "cranking"
                  ? "animate-pulse border-volt text-volt-ink"
                  : "border-line bg-background text-muted-foreground hover:border-foreground/30"
            }`}
          >
            {engine === "off" && <span aria-hidden className="absolute inset-0 animate-pulse rounded-2xl border-2 border-volt/60" />}
            <Power className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => gearShift(-1)}
            aria-label="Shift down"
            className="grid h-14 flex-1 shrink-0 place-items-center sm:w-14 sm:flex-none rounded-2xl border border-line bg-background transition active:scale-95 hover:border-foreground/30"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => gearShift(1)}
            aria-label="Shift up"
            className="grid h-14 flex-1 shrink-0 place-items-center sm:w-14 sm:flex-none rounded-2xl border border-line bg-background transition active:scale-95 hover:border-foreground/30"
          >
            <ChevronUp className="h-5 w-5" />
          </button>
          {/* Phones: brake and rev share their own row, like pedals. */}
          <div aria-hidden className="order-last -mb-2 h-0 basis-full sm:hidden" />
          <button
            type="button"
            aria-label="Hold to brake"
            aria-pressed={braking}
            onPointerDown={(e) => {
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {}
              brake(true);
            }}
            onPointerUp={() => brake(false)}
            onPointerCancel={() => brake(false)}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && brake(true)}
            onKeyUp={(e) => (e.key === " " || e.key === "Enter") && brake(false)}
            className={`order-last flex h-14 basis-[calc(36%-0.25rem)] touch-none items-center justify-center gap-2 rounded-2xl border text-sm font-semibold tracking-wide transition active:scale-[0.98] sm:order-none sm:basis-auto sm:w-28 sm:flex-none ${
              braking
                ? "border-[#ff5a2a] bg-[#ff5a2a] text-white shadow-[0_0_28px_rgba(255,90,42,0.45)]"
                : "border-line bg-background text-foreground hover:border-foreground/30"
            }`}
          >
            BRAKE
          </button>
          <button
            type="button"
            aria-label="Hold to rev"
            aria-pressed={revving}
            onPointerDown={(e) => {
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {}
              rev(true);
            }}
            onPointerUp={() => rev(false)}
            onPointerCancel={() => rev(false)}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && rev(true)}
            onKeyUp={(e) => (e.key === " " || e.key === "Enter") && rev(false)}
            className={`relative order-last flex h-14 basis-[calc(64%-0.25rem)] grow touch-none sm:order-none sm:basis-auto sm:flex-1 items-center justify-center gap-2 overflow-hidden rounded-2xl text-sm font-semibold tracking-wide transition active:scale-[0.98] ${
              revving ? "bg-volt text-[#0a0b05] shadow-[0_0_32px_var(--glow)]" : "bg-foreground text-background"
            }`}
          >
            REV <span className="label opacity-60">hold</span>
          </button>
          <button
            type="button"
            onClick={toggleSound}
            aria-label={sound ? "Turn engine sound off" : "Turn engine sound on"}
            className="grid h-14 flex-1 shrink-0 place-items-center sm:w-14 sm:flex-none rounded-2xl border border-line bg-background transition active:scale-95 hover:border-foreground/30"
          >
            {sound ? <Volume2 className="h-5 w-5 text-volt-ink" /> : <VolumeX className="h-5 w-5 text-muted-foreground" />}
          </button>
        </div>
        <p className="label mt-3 hidden text-muted-foreground sm:block">Keys while hovering: I ignition · W rev · S brake · Q / E shift</p>
      </div>
    </div>
  );
}

/**
 * "Model the machine, then the code." CAD skills and the modelling workflow,
 * with a playable physics simulation of a two-cylinder engine and four-speed gearbox.
 */
export default function CadSim() {
  return (
    <section id="simulation" className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-36">
      <SectionHead
        index="02"
        label="CAD simulation"
        lines={["Model the machine,", <>then <Serif className="text-volt-ink">the code.</Serif></>]}
        aside="I model mechanical systems in CAD and simulate their physics, so the geometry and the motion are right before anything gets made. Take the gearbox for a spin."
      />

      <Reveal className="mt-14 overflow-hidden rounded-[2rem] border border-line bg-card">
        <div className="grid lg:grid-cols-[0.82fr_1.18fr]">
          <div className="flex flex-col gap-8 border-t border-line p-6 sm:p-10 lg:border-t-0 lg:border-r">
            <div>
              <p className="label text-volt-ink">CAD · 3D modelling · Physics simulation</p>
              <p className="mt-4 text-lg leading-relaxed">{cadSim.intro}</p>
            </div>
            <ol className="space-y-4">
              {cadSim.steps.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[2.25rem_1fr] gap-3">
                  <span className="label pt-1 text-muted-foreground">0{i + 1}</span>
                  <div>
                    <p className="font-display text-lg font-semibold tracking-tight">{s.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="rounded-2xl border border-line bg-background/60 p-5">
              <p className="label flex items-center gap-2 text-volt-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-volt" />
                {cadSim.physics.title}
              </p>
              <p className="mt-3 text-sm leading-relaxed">{cadSim.physics.body}</p>
              <ol className="mt-3 flex flex-wrap items-center gap-1.5">
                {cadSim.physics.chain.map((c, i) => (
                  <li key={c} className="flex items-center gap-1.5">
                    {i > 0 && <span aria-hidden className="text-muted-foreground">→</span>}
                    <span className="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] text-foreground">{c}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{cadSim.physics.proof}</p>
            </div>
            <div className="mt-auto flex flex-wrap gap-1.5">
              {cadSim.skills.map((s) => (
                <span key={s} className="rounded-full border border-line px-3 py-1 text-xs text-muted-foreground">
                  {s}
                </span>
              ))}
            </div>
          </div>
          <Playground />
          {/* Phones: no mini-game, a 2D section of the gearbox instead. */}
          <div className="order-first border-b border-line p-5 md:hidden">
            <p className="label text-muted-foreground">2-cyl · 4-speed · constant mesh</p>
            <div className="mt-3 aspect-[360/190] w-full">
              <FlatGearbox />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              The playable 3D gearbox runs on larger screens: open this page on a laptop or tablet to start the engine and
              drive it.
            </p>
          </div>
        </div>
        <p className="border-t border-line px-6 py-4 text-xs leading-relaxed text-muted-foreground sm:px-10">
          Every part is modelled in code with real tooth counts, so the ratios (3.14 · 2.20 · 1.57 · 1.12) come straight from
          the geometry. The physics is first-principles: throttle airflow fills each cylinder, compression and combustion
          pressure push the pistons, and that torque turns the crank, slips or grips the clutch, and drives a 1,150 kg car
          against drag; the brakes stop it at the tyres&rsquo; grip limit and heat up doing it. Torque, idle, engine braking and the stop
          all emerge from it. Every part turns at its true speed,
          matching the tachometer; fast parts are drawn with motion blur, the way a camera sees them.
        </p>
      </Reveal>
    </section>
  );
}

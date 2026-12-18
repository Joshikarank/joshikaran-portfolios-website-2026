"use client";

import { useRef, type ReactNode } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { damp, useMats, useModel } from "./kit";
import { pointer, useReducedMotion } from "@/lib/client";

/** Shared turntable: slow idle sway plus a pointer-driven tilt. */
function Turntable({ children, tilt = 0.45, sway = 0.35 }: { children: ReactNode; tilt?: number; sway?: number }) {
  const ref = useRef<THREE.Group>(null);
  const reduce = useReducedMotion();
  useFrame((s, dt) => {
    const r = ref.current;
    if (!r) return;
    const t = s.clock.elapsedTime;
    r.rotation.y = damp(r.rotation.y, (reduce ? 0 : Math.sin(t * 0.35) * sway) + pointer.x * 0.35, 3, dt);
    r.rotation.x = damp(r.rotation.x, tilt - pointer.y * 0.15, 3, dt);
  });
  return <group ref={ref}>{children}</group>;
}

/* AI Crypto Trading Simulator — a candlestick chart. */
export function CandlesScene() {
  const g = useModel("candles");
  const m = useMats();
  return (
    <Turntable tilt={0.15} sway={0.6}>
      <group position={[0, -0.85, 0]}>
        <mesh geometry={g.candles_up} material={m.volt} />
        <mesh geometry={g.candles_down} material={m.ember} />
      </group>
    </Turntable>
  );
}

/* PCB Defect Detection — a board whose defect ring pulses like a detection box. */
export function PcbScene() {
  const g = useModel("pcb");
  const m = useMats();
  const ring = useRef<THREE.Mesh>(null);
  const reduce = useReducedMotion();
  useFrame((s) => {
    if (!ring.current || reduce) return;
    const k = 1 + Math.sin(s.clock.elapsedTime * 3) * 0.18;
    ring.current.scale.set(k, 1, k);
  });
  return (
    <Turntable tilt={0.75} sway={0.4}>
      <group scale={0.95}>
        <mesh geometry={g.board} material={m.ink} />
        <mesh geometry={g.chips} material={m.gunmetal} />
        <mesh geometry={g.pins} material={m.chrome} />
        <mesh geometry={g.traces} material={m.volt} />
        {/* The ring is modelled in place; pivot it around its own centre (0.55, 0.24, 0.45 in Y-up). */}
        <group position={[0.55, 0.24, 0.45]}>
          <mesh ref={ring} geometry={g.defect} material={m.ember} position={[-0.55, -0.24, -0.45]} />
        </group>
      </group>
    </Turntable>
  );
}

/* RAGSTRUCT — loose document sheets below, structured blocks stacking above. */
export function RagScene() {
  const g = useModel("rag");
  const m = useMats();
  const reduce = useReducedMotion();
  const sheets = useRef<(THREE.Mesh | null)[]>([]);
  useFrame((s) => {
    if (reduce) return;
    const t = s.clock.elapsedTime;
    sheets.current.forEach((sh, i) => {
      if (!sh) return;
      sh.position.y = -0.9 + i * 0.09 + Math.sin(t * 1.2 + i) * 0.05;
      sh.rotation.y = 0.3 * Math.sin(t * 0.5 + i * 1.7) + i * 0.35;
    });
  });
  const blockMats = [m.volt, m.violet, m.chrome, m.volt];
  return (
    <Turntable tilt={0.35} sway={0.5}>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`s${i}`}
          ref={(el) => void (sheets.current[i] = el)}
          geometry={g.sheet}
          material={i % 2 ? m.glass : m.chrome}
          position={[0, -0.9 + i * 0.09, 0]}
          rotation={[0, i * 0.35, 0]}
        />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Float key={`b${i}`} speed={reduce ? 0 : 2} floatIntensity={0.25} rotationIntensity={0}>
          <mesh geometry={g.block} material={blockMats[i]} position={[(i % 2 ? 0.12 : -0.12), -0.25 + i * 0.24, 0]} />
        </Float>
      ))}
    </Turntable>
  );
}

/* This portfolio — the JK monogram, extruded by Sculta's text3d. */
export function MonogramScene() {
  const g = useModel("glyphs");
  const m = useMats();
  return (
    <Turntable tilt={0} sway={0.7}>
      <Float speed={1.5} floatIntensity={0.5}>
        <mesh geometry={g.jk} material={m.irid} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.11]} scale={1.5} />
      </Float>
    </Turntable>
  );
}

/* Contact — HELLO, following the cursor. */
export function HelloScene() {
  const g = useModel("glyphs");
  const m = useMats();
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const r = ref.current;
    if (!r) return;
    // Rest at a three-quarter angle so the extrusion depth reads, then follow the cursor.
    r.rotation.y = damp(r.rotation.y, -0.45 + pointer.x * 0.6, 4, dt);
    r.rotation.x = damp(r.rotation.x, 0.3 - pointer.y * 0.4, 4, dt);
  });
  return (
    <group ref={ref}>
      <Float speed={2} floatIntensity={0.6} rotationIntensity={0.2}>
        <mesh geometry={g.hello} material={m.volt} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.09]} scale={1.05} />
        <mesh geometry={g.hello} material={m.gunmetal} rotation={[Math.PI / 2, 0, 0]} position={[0.06, -0.06, -0.32]} scale={1.05} />
      </Float>
    </group>
  );
}


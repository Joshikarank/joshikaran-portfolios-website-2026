"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import { damp, useMats, useModel } from "./kit";
import { pointer, useReducedMotion } from "@/lib/client";

const LABELS = ["lbl_api", "lbl_core", "lbl_ai", "lbl_search"] as const;
const smooth = (a: number, b: number, v: number) => THREE.MathUtils.smoothstep(v, a, b);

/**
 * "Monolith → microservices": four Sculta server blades start fused into one
 * slab and split apart as the Experience section scrolls, each revealing the
 * service it became.
 */
export default function BladesScene({ progress }: { progress?: MotionValue<number> }) {
  const g = useModel("blades");
  const m = useMats();
  const reduce = useReducedMotion();
  const root = useRef<THREE.Group>(null);
  const blades = useRef<(THREE.Group | null)[]>([]);
  const labels = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state, dt) => {
    const p = progress?.get() ?? 0;
    const e = smooth(0.12, 0.55, p);
    const t = state.clock.elapsedTime;

    blades.current.forEach((b, i) => {
      if (!b) return;
      const k = i - 1.5;
      b.position.y = damp(b.position.y, k * (0.24 + e * 0.62), 6, dt);
      b.position.x = damp(b.position.x, (i % 2 ? 0.32 : -0.32) * e, 6, dt);
      b.rotation.y = damp(b.rotation.y, k * 0.16 * e, 6, dt);
      const lbl = labels.current[i];
      if (lbl) lbl.scale.setScalar(damp(lbl.scale.x, Math.max(0.0001, smooth(0.35 + i * 0.05, 0.6 + i * 0.05, p)), 8, dt));
    });

    const r = root.current;
    if (r) {
      const spin = reduce ? 0 : Math.sin(t * 0.3) * 0.12;
      r.rotation.y = damp(r.rotation.y, -0.5 + p * 0.9 + pointer.x * 0.2 + spin, 3, dt);
      r.rotation.x = damp(r.rotation.x, pointer.y * -0.08, 3, dt);
    }
  });

  return (
    <group ref={root} scale={0.74}>
      {LABELS.map((name, i) => (
        <group key={name} ref={(el) => void (blades.current[i] = el)}>
          <mesh geometry={g.blade} material={i === 2 ? m.violet : m.gunmetal} />
          <mesh geometry={g.leds} material={m.volt} />
          <mesh
            ref={(el) => void (labels.current[i] = el)}
            geometry={g[name]}
            material={m.volt}
            position={[-0.35, 0.221, 0.42]}
            scale={0.0001}
          />
        </group>
      ))}
    </group>
  );
}


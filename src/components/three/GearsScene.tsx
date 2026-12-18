"use client";

import { useRef } from "react";
import type { Group, Mesh } from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import type { MotionValue } from "framer-motion";
import { damp, useMats, useModel } from "./kit";
import { pointer, useReducedMotion, useThemeValue } from "@/lib/client";

/**
 * "Domain first" — two meshing spur gears (24T / 12T, module 0.1) built in Sculta.
 * The big wheel (the domain) drives the pinion (the code) at 2× speed, offset
 * half a tooth so the teeth really mesh. Scrolling the section turns the train.
 */
export default function GearsScene({
  progress,
}: {
  progress?: MotionValue<number>;
}) {
  const g = useModel("gears");
  const m = useMats();
  const theme = useThemeValue();
  const reduce = useReducedMotion();
  const aspect = useThree((s) => s.size.width / s.size.height);

  const root = useRef<Group>(null);
  const big = useRef<Mesh>(null);
  const small = useRef<Mesh>(null);
  const orbit = useRef<Group>(null);
  const core = useRef<Mesh>(null);
  const bolt = useRef<Group>(null);
  const boltPos = useRef<Group>(null);
  const theta = useRef(0);
  const lastP = useRef(0);

  useFrame((state, dt) => {
    const p = progress?.get() ?? 0;
    const t = state.clock.elapsedTime;
    theta.current += dt * (reduce ? 0 : 0.25) + (p - lastP.current) * 9;
    lastP.current = p;
    const th = theta.current;

    if (big.current) big.current.rotation.y = th;
    if (small.current) small.current.rotation.y = -2 * th + Math.PI / 12;
    if (core.current && !reduce) {
      core.current.rotation.x = t * 0.4;
      core.current.rotation.y = t * 0.55;
    }
    if (orbit.current && !reduce) {
      orbit.current.rotation.z = t * 0.25;
      orbit.current.rotation.x = 0.35 + Math.sin(t * 0.4) * 0.15;
    }
    if (bolt.current && !reduce) {
      bolt.current.rotation.y = t * 0.8;
      bolt.current.rotation.z = 0.5 + Math.sin(t * 0.6) * 0.2;
    }
    // Keep the bolt inside narrow (mobile) views.
    if (boltPos.current)
      boltPos.current.position.x = Math.min(1, aspect * 0.75) * 1.45;
    const r = root.current;
    if (r) {
      r.rotation.x = damp(r.rotation.x, 0.95 - pointer.y * 0.2, 3, dt);
      r.rotation.z = damp(
        r.rotation.z,
        -0.25 - pointer.x * 0.25 + p * 0.3,
        3,
        dt,
      );
      const s = Math.min(0.85, aspect * 0.8);
      r.scale.setScalar(damp(r.scale.x, s, 4, dt));
    }
  });

  return (
    <>
      {/* Shift right: the orbit ring around the big wheel makes the pair left-heavy. */}
      <group position={[0.3, -0.1, 0]}>
        <group ref={root} rotation={[1.05, 0, -0.18]}>
          <mesh
            ref={big}
            geometry={g.gear_big}
            material={m.chrome}
            position={[-0.9, 0, 0]}
          />
          <mesh
            ref={small}
            geometry={g.gear_small}
            material={m.volt}
            position={[0.9, 0, 0]}
          />
          <group position={[-0.9, 0, 0]}>
            <group ref={orbit} scale={1.7}>
              <mesh geometry={g.orbit} material={m.violet} />
            </group>
          </group>
          <Float
            speed={reduce ? 0 : 2}
            rotationIntensity={0.4}
            floatIntensity={0.6}
          >
            <mesh
              ref={core}
              geometry={g.core}
              material={m.irid}
              position={[-0.9, 0.85, 0]}
              scale={0.9}
            />
          </Float>
        </group>
      </group>
      <group ref={boltPos} position={[1.45, 1.35, 0.4]}>
        <Float speed={reduce ? 0 : 1.6} floatIntensity={1.2}>
          <group ref={bolt} scale={Math.min(1, aspect * 0.8)}>
            <mesh
              geometry={g.bolt}
              material={m.chrome}
              position={[0, -0.26, 0]}
            />
          </group>
        </Float>
      </group>
      <Sparkles
        count={40}
        scale={[6, 4, 3]}
        size={2.2}
        speed={reduce ? 0 : 0.35}
        color={theme === "dark" ? "#c8f03c" : "#5b45f0"}
        opacity={0.7}
      />
    </>
  );
}


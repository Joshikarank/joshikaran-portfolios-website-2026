"use client";

import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { useThemeValue, type Theme } from "@/lib/client";
import { modelVersions } from "@/lib/models.gen";

/* ─────────── Environment ───────────
 * A procedural studio (three's RoomEnvironment) baked once into a PMREM map
 * and shared by every view — realistic metal reflections, zero HDR downloads. */
let envTex: THREE.Texture | null = null;
function getEnv(gl: THREE.WebGLRenderer) {
  if (!envTex) {
    const pmrem = new THREE.PMREMGenerator(gl);
    envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }
  return envTex;
}

function applyEnv(scene: THREE.Scene, gl: THREE.WebGLRenderer, theme: Theme) {
  scene.environment = getEnv(gl);
  scene.environmentIntensity = theme === "dark" ? 1 : 0.85;
}

export function Env() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const theme = useThemeValue();
  useLayoutEffect(() => {
    applyEnv(scene as THREE.Scene, gl, theme);
  }, [gl, scene, theme]);
  return (
    <>
      <ambientLight intensity={theme === "dark" ? 0.25 : 0.5} />
      <directionalLight position={[4, 6, 5]} intensity={theme === "dark" ? 1.6 : 1.2} />
      <directionalLight position={[-5, -2, -3]} intensity={0.6} color={theme === "dark" ? "#8b7bff" : "#ffffff"} />
    </>
  );
}

/* ─────────── Materials ───────────
 * One palette per theme, cached so every view shares the same instances. */
export type Mats = Record<"chrome" | "gunmetal" | "volt" | "violet" | "ember" | "irid" | "glass" | "ink", THREE.Material>;

const cache: Partial<Record<Theme, Mats>> = {};

function build(theme: Theme): Mats {
  const dark = theme === "dark";
  const P = THREE.MeshPhysicalMaterial;
  return {
    chrome: new P({ color: dark ? "#e6e8ee" : "#3b3d46", metalness: 1, roughness: dark ? 0.16 : 0.2 }),
    gunmetal: new P({ color: dark ? "#35363e" : "#23242a", metalness: 0.85, roughness: 0.32, clearcoat: 0.6 }),
    volt: new P({
      color: "#c8f03c",
      metalness: 0.15,
      roughness: 0.3,
      clearcoat: 1,
      emissive: new THREE.Color("#c8f03c"),
      emissiveIntensity: dark ? 0.12 : 0,
    }),
    violet: new P({ color: dark ? "#8b7bff" : "#5b45f0", metalness: 0.45, roughness: 0.25, clearcoat: 1 }),
    ember: new P({
      color: dark ? "#ff7a45" : "#e2582a",
      metalness: 0.2,
      roughness: 0.3,
      clearcoat: 1,
      emissive: new THREE.Color("#ff5a1f"),
      emissiveIntensity: dark ? 0.2 : 0,
    }),
    irid: new P({
      color: dark ? "#ffffff" : "#d9d4ff",
      metalness: 1,
      roughness: 0.1,
      iridescence: 1,
      iridescenceIOR: 1.8,
      iridescenceThicknessMinimum: 180,
      iridescenceThicknessMaximum: 900,
    }),
    glass: new P({
      color: dark ? "#ffffff" : "#5b45f0",
      metalness: 0,
      roughness: 0,
      clearcoat: 1,
      transparent: true,
      opacity: dark ? 0.22 : 0.28,
      iridescence: 1,
      depthWrite: false,
    }),
    ink: new P({ color: dark ? "#141418" : "#1a1b20", metalness: 0.3, roughness: 0.45, clearcoat: 1, clearcoatRoughness: 0.2 }),
  };
}

export function useMats(): Mats {
  const theme = useThemeValue();
  return useMemo(() => (cache[theme] ??= build(theme)), [theme]);
}

/* ─────────── Sculta models ───────────
 * Every .glb in /public/models is generated from /sculpt/*.sculta and compressed
 * with meshopt + quantization (npm run models). The ?v= content hash lets the
 * files be cached as immutable. */
export type ModelName = keyof typeof modelVersions;

export const modelUrl = (name: ModelName) => `/models/${name}.glb?v=${modelVersions[name]}`;

export const preloadModel = (name: ModelName) => useGLTF.preload(modelUrl(name));

/**
 * Quantized meshes keep part of each vertex position in the node's scale and
 * translation. Bake that transform back into plain float geometry so scenes can
 * place parts freely, as if each were modelled at the origin.
 */
function bake(mesh: THREE.Mesh) {
  const g = mesh.geometry.clone();
  for (const attr of ["position", "normal"] as const) {
    const a = g.getAttribute(attr);
    if (!a) continue;
    const f = new Float32Array(a.count * 3);
    for (let i = 0; i < a.count; i++) {
      f[i * 3] = a.getX(i);
      f[i * 3 + 1] = a.getY(i);
      f[i * 3 + 2] = a.getZ(i);
    }
    g.setAttribute(attr, new THREE.BufferAttribute(f, 3));
  }
  mesh.updateWorldMatrix(true, false);
  g.applyMatrix4(mesh.matrixWorld);
  g.computeBoundingSphere();
  return g;
}

const baked = new WeakMap<object, Record<string, THREE.BufferGeometry>>();

/** Mesh geometries of a model, keyed by Sculta part name. */
export function useModel(name: ModelName) {
  const { nodes, scene } = useGLTF(modelUrl(name));
  return useMemo(() => {
    let out = baked.get(scene);
    if (!out) {
      out = {};
      for (const [k, n] of Object.entries(nodes)) if ((n as THREE.Mesh).isMesh) out[k] = bake(n as THREE.Mesh);
      baked.set(scene, out);
    }
    return out;
  }, [nodes, scene]);
}

export const damp = THREE.MathUtils.damp;

/* ─────────── Glow ───────────
 * Soft radial-gradient texture for sprite "glows" (no post-processing inside Views). */
let haloTex: THREE.Texture | null = null;
export function haloTexture() {
  if (!haloTex) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const gr = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.25, "rgba(255,255,255,0.55)");
    gr.addColorStop(0.6, "rgba(255,255,255,0.12)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 128, 128);
    haloTex = new THREE.CanvasTexture(c);
  }
  return haloTex;
}

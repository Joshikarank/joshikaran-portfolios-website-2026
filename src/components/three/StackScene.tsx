"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import type { MotionValue } from "framer-motion";
import { damp, preloadModel, useMats, useModel } from "./kit";
import { pointer, useReducedMotion, useThemeValue, type Theme } from "@/lib/client";

const UP = [Math.PI / 2, 0, 0] as const; // Sculta's flat (XY) parts → upright, facing the camera

/* ─────────── Layout (scene units, Y-up) ─────────── */
const POS = {
  ui: new THREE.Vector3(-1.45, 0.5, -0.3),
  api: new THREE.Vector3(0, -0.45, 0.45),
  db: new THREE.Vector3(1.5, -0.95, -0.15),
  ai: new THREE.Vector3(1.35, 0.95, -0.45),
};

/** Pipes, each drawn source → sink: 0 UI→API, 1 API→DB, 2 API→AI. */
const PIPES: THREE.Vector3[][] = [
  [new THREE.Vector3(-0.55, 0.2, -0.25), new THREE.Vector3(-0.35, -0.3, 0.3), POS.api.clone().add(new THREE.Vector3(-0.45, 0.1, 0))],
  [POS.api.clone().add(new THREE.Vector3(0.45, -0.05, 0)), new THREE.Vector3(0.95, -0.45, 0.2), POS.db.clone().add(new THREE.Vector3(-0.5, 0.4, 0))],
  [POS.api.clone().add(new THREE.Vector3(0.2, 0.25, 0)), new THREE.Vector3(0.45, 0.55, 0), POS.ai.clone().add(new THREE.Vector3(-0.95, -0.2, 0))],
];

/** Neural-net node centres, matching sculpt/stack.sculta (3-4-2, local to the net). */
const L1 = [0, 1, 2].map((a) => new THREE.Vector3(-0.8, (a - 1) * 0.45, 0));
const L2 = [0, 1, 2, 3].map((b) => new THREE.Vector3(0, (b - 1.5) * 0.4, 0));
const L3 = [0, 1].map((c) => new THREE.Vector3(0.8, (c - 0.5) * 0.45, 0));
const LAYERS = [L1, L2, L3];
const EDGES1 = L1.flatMap((a) => L2.map((b) => [a, b] as const));
const EDGES2 = L2.flatMap((b) => L3.map((c) => [b, c] as const));

/* ─────────── The request cycle ───────────
 * One loop of CYCLE seconds, phases in 0..1:
 *   UI ─request→ API (processes) ─fan-out→ DB (writes, fills) + AI (layer-by-layer inference)
 *   DB ─ack→ API · AI ─response→ API ─response→ UI (code lines flash). */
const CYCLE = 8.4;
const T = {
  req: [0.1, 0.217],
  apiIn: 0.233,
  fan: [0.256, 0.365],
  write: 0.373,
  l1: 0.389,
  e1: [0.396, 0.459],
  l2: 0.467,
  e2: [0.474, 0.537],
  l3: 0.545,
  dbAck: [0.428, 0.537],
  aiRes: [0.568, 0.677],
  apiOut: 0.693,
  res: [0.701, 0.818],
  uiIn: 0.833,
} as const;

/* Browser window beats. The browser runs its own, faster loop (UI_CYCLE seconds) so it
 * is always busy: the cursor hops to a target, clicks, the page loads, then renders. */
const UI_CYCLE = 2.6;
const U = {
  move: [0.0, 0.2], // cursor glides to the next target
  click: 0.24,
  load: 0.26, // loading bar starts
  resp: 0.6, // response lands: page renders
} as const;
/** Click targets the cursor tours: the CTA button, then the cards. */
const TARGETS = [
  { x: 0.56, y: 0.17, card: -1 },
  { x: -0.52, y: -0.34, card: 0 },
  { x: 0.56, y: 0.17, card: -1 },
  { x: 0.68, y: -0.36, card: 2 },
  { x: 0.08, y: -0.33, card: 1 },
];
/** Hero text lines on the page: left x, y, full width, thickness, accent? */
const HERO_LINES = [
  { y: 0.245, w: 0.72, h: 1.5, accent: true },
  { y: 0.17, w: 0.5, h: 1.5, accent: true },
  { y: 0.07, w: 0.8, h: 0.6, accent: false },
  { y: 0.02, w: 0.62, h: 0.6, accent: false },
];
const CARD_X = [-0.6, 0, 0.6];
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};
const easeOutBack = (v: number) => {
  const x = clamp01(v) - 1;
  return 1 + 2.4 * x * x * x + 1.4 * x * x;
};
const FILL_STEPS = 5; // writes until the DB is full; the next cycle flushes it

/** 0..1 progress inside [a, b], or -1 outside it. */
const seg = (t: number, [a, b]: readonly [number, number]) => (t < a || t > b ? -1 : (t - a) / (b - a));
/** Smooth bell around `c`, 1 at the centre, 0 beyond ±w. */
const bell = (t: number, c: number, w = 0.035) => Math.max(0, 1 - ((t - c) / w) ** 2);

/* ─────────── Glow ───────────
 * No post-processing inside drei Views, so glow is faked with soft radial-gradient
 * sprites: additive on dark backgrounds, normal blending on light ones. */
let haloTex: THREE.Texture | null = null;
function getHalo() {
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

/** Faint static reflection for the browser's glass: bright top-left, clear elsewhere. */
let glassTex: THREE.Texture | null = null;
function getGlass() {
  if (!glassTex) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const gr = ctx.createLinearGradient(0, 0, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,0.55)");
    gr.addColorStop(0.35, "rgba(255,255,255,0.12)");
    gr.addColorStop(0.36, "rgba(255,255,255,0.03)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 128, 128);
    glassTex = new THREE.CanvasTexture(c);
  }
  return glassTex;
}

/** A soft diagonal light band; sliding its offset sweeps a sheen across the glass. */
let bandTex: THREE.Texture | null = null;
function getBand() {
  if (!bandTex) {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d")!;
    ctx.translate(128, 128);
    ctx.rotate(-0.4);
    const gr = ctx.createLinearGradient(-36, 0, 36, 0);
    gr.addColorStop(0, "rgba(255,255,255,0)");
    gr.addColorStop(0.5, "rgba(255,255,255,1)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gr;
    ctx.fillRect(-36, -400, 72, 800);
    bandTex = new THREE.CanvasTexture(c);
    bandTex.wrapS = bandTex.wrapT = THREE.ClampToEdgeWrapping;
  }
  return bandTex;
}

/** Vertical ramp for the DB contents: dim at the bottom, bright at the surface. */
let rampTex: THREE.Texture | null = null;
function getRamp() {
  if (!rampTex) {
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 128;
    const ctx = c.getContext("2d")!;
    const gr = ctx.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, "rgb(255,255,255)");
    gr.addColorStop(0.12, "rgb(235,235,235)");
    gr.addColorStop(1, "rgb(80,80,80)");
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 4, 128);
    rampTex = new THREE.CanvasTexture(c);
  }
  return rampTex;
}

type Swatch = { req: string; res: string; node: string; fill: string; core: string; surface: string; haloGain: number };
const PALETTE: Record<Theme, Swatch> = {
  dark: { req: "#c8f03c", res: "#a99bff", node: "#c8f03c", fill: "#c8f03c", core: "#f2ffc4", surface: "#eaffb0", haloGain: 1 },
  light: { req: "#5b45f0", res: "#e2582a", node: "#5b45f0", fill: "#5b45f0", core: "#b3a8ff", surface: "#9d8fff", haloGain: 0.55 },
};

/** Materials owned by this scene (they animate, so they can't share the global cache). */
function useSceneMats(theme: Theme, m: ReturnType<typeof useMats>) {
  const mats = useMemo(() => {
    const c = PALETTE[theme];
    const dark = theme === "dark";
    const halo = (color: string) =>
      new THREE.SpriteMaterial({
        map: getHalo(),
        color,
        transparent: true,
        depthWrite: false,
        opacity: 0,
        blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending,
      });
    const glowClone = (base: THREE.Material, emissive: string) => {
      const mat = (base as THREE.MeshPhysicalMaterial).clone();
      mat.emissive = new THREE.Color(emissive);
      mat.emissiveIntensity = 0;
      return mat;
    };
    return {
      palette: c,
      req: new THREE.MeshBasicMaterial({ color: c.req }),
      res: new THREE.MeshBasicMaterial({ color: c.res }),
      api: glowClone(m.violet, dark ? "#8b7bff" : "#5b45f0"),
      ring: glowClone(m.volt, "#c8f03c"),
      ui: dark ? glowClone(m.volt, "#c8f03c") : glowClone(m.violet, "#5b45f0"),
      seams: glowClone(m.volt, "#c8f03c"),
      shell: new THREE.MeshPhysicalMaterial({
        color: dark ? "#d9dce4" : "#9aa0ad",
        metalness: 0.7,
        roughness: 0.15,
        transparent: true,
        opacity: dark ? 0.3 : 0.4,
        depthWrite: false,
      }),
      // DB contents: a ramped, self-lit liquid with a brighter core and a glowing surface.
      fill: new THREE.MeshBasicMaterial({
        color: c.fill,
        map: getRamp(),
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
      core: new THREE.MeshBasicMaterial({
        color: c.core,
        map: getRamp(),
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
      surface: new THREE.MeshBasicMaterial({
        color: c.surface,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
      haloFill: halo(c.fill),
      // Browser window
      screen: new THREE.MeshStandardMaterial({
        color: dark ? "#0f1115" : "#e9e6dc",
        roughness: 0.6,
        emissive: c.req,
        emissiveIntensity: 0,
      }),
      panel: new THREE.MeshStandardMaterial({ color: dark ? "#22252d" : "#d6d1c3", roughness: 0.55 }),
      panelHi: new THREE.MeshStandardMaterial({ color: dark ? "#30343e" : "#c4bdab", roughness: 0.5 }),
      muted: new THREE.MeshStandardMaterial({ color: dark ? "#555b68" : "#9c9583", roughness: 0.6 }),
      cards: CARD_X.map(
        () =>
          new THREE.MeshStandardMaterial({
            color: dark ? "#1b1e25" : "#f7f5ef",
            roughness: 0.45,
            emissive: c.req,
            emissiveIntensity: 0,
          })
      ),
      btn: dark ? glowClone(m.volt, c.req) : glowClone(m.violet, c.req),
      lock: new THREE.MeshStandardMaterial({
        color: dark ? "#a7adb9" : "#6b6f7a",
        metalness: 0.4,
        roughness: 0.35,
        emissive: c.req,
        emissiveIntensity: 0,
      }),
      load: new THREE.MeshBasicMaterial({ color: c.req, transparent: true, opacity: 0, depthWrite: false }),
      cursor: new THREE.MeshStandardMaterial({ color: dark ? "#f3f2ec" : "#17181c", roughness: 0.4 }),
      glass: new THREE.MeshBasicMaterial({
        map: getGlass(),
        transparent: true,
        opacity: dark ? 0.16 : 0.4,
        depthWrite: false,
      }),
      sheen: new THREE.MeshBasicMaterial({
        map: getBand(),
        color: dark ? "#f4ffd8" : "#ffffff",
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
      haloBtn: halo(c.req),
      haloLock: halo(c.req),
      haloReq: halo(c.req),
      haloApi: halo(dark ? "#8b7bff" : "#5b45f0"),
      haloUi: halo(c.req),
      haloDb: halo(c.fill),
      // Per-sprite materials (each fades on its own).
      nodeHalos: LAYERS.map((layer) => layer.map(() => halo(c.node))),
      edgeHalos: [...EDGES1, ...EDGES2].map(() => halo(c.req)),
      packetHalos: PACKETS.map((i) => halo(i >= 3 ? c.res : c.req)),
    };
  }, [theme, m]);

  useEffect(
    () => () => {
      Object.values(mats)
        .flat(2)
        .forEach((v) => v instanceof THREE.Material && v.dispose());
    },
    [mats]
  );
  return mats;
}

/* three.js materials are mutable by design; these helpers set per-frame values. */
const setGlow = (mat: THREE.Material, v: number) => void ((mat as THREE.MeshPhysicalMaterial).emissiveIntensity = v);
const setOpacity = (mat: THREE.Material, v: number) => void (mat.opacity = v);
const setMapX = (mat: THREE.MeshBasicMaterial, v: number) => void (mat.map && (mat.map.offset.x = v));

type Packet = { mesh: THREE.Mesh | null; halo: THREE.Sprite | null };

/** 0 request UI→API · 1/2 fan-out to DB/AI · 3 DB ack · 4 AI response · 5 response API→UI */
const PACKETS = [0, 1, 2, 3, 4, 5];

/**
 * Hero sculpture — a full-stack + AI pipeline modelled in Sculta and animated as
 * one live request: browser → API → (database write + neural-net inference) →
 * responses back to the browser. Scroll lifts the assembly away.
 */
export default function StackScene({ progress }: { progress?: MotionValue<number> }) {
  const g = useModel("stack");
  const m = useMats();
  const theme = useThemeValue();
  const reduce = useReducedMotion();
  const aspect = useThree((s) => s.size.width / s.size.height);
  const s = useSceneMats(theme, m);

  const root = useRef<THREE.Group>(null);
  const api = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const nn = useRef<THREE.Group>(null);
  const fill = useRef<THREE.Mesh>(null);
  const core = useRef<THREE.Mesh>(null);
  const surface = useRef<THREE.Mesh>(null);
  const haloFill = useRef<THREE.Sprite>(null);
  const haloApi = useRef<THREE.Sprite>(null);
  const haloUi = useRef<THREE.Sprite>(null);
  const win = useRef<THREE.Group>(null);
  const btn = useRef<THREE.Mesh>(null);
  const load = useRef<THREE.Mesh>(null);
  const cursor = useRef<THREE.Mesh>(null);
  const cards = useRef<(THREE.Group | null)[]>([]);
  const lines = useRef<(THREE.Mesh | null)[]>([]);
  const haloBtn = useRef<THREE.Sprite>(null);
  const haloLock = useRef<THREE.Sprite>(null);
  const haloDb = useRef<THREE.Sprite>(null);
  const nodeHalos = useRef<(THREE.Sprite | null)[][]>([[], [], []]);
  const edgePulses = useRef<(THREE.Sprite | null)[]>([]);
  const packets = useRef<Packet[]>(PACKETS.map(() => ({ mesh: null, halo: null })));
  const level = useRef(0);
  const spin = useRef(0);

  const curves = useMemo(() => PIPES.map((pts) => new THREE.CatmullRomCurve3(pts)), []);
  const tubes = useMemo(() => curves.map((c) => new THREE.TubeGeometry(c, 48, 0.014, 8, false)), [curves]);
  const fillGeo = useMemo(() => new THREE.CylinderGeometry(0.44, 0.44, 1, 48, 1, true).translate(0, 0.5, 0), []);
  const coreGeo = useMemo(() => new THREE.CylinderGeometry(0.26, 0.26, 1, 32, 1, true).translate(0, 0.5, 0), []);
  const surfaceGeo = useMemo(() => new THREE.CircleGeometry(0.44, 48).rotateX(-Math.PI / 2), []);

  useFrame((state, dt) => {
    const p = progress?.get() ?? 0;
    const time = state.clock.elapsedTime;
    const gain = s.palette.haloGain;

    // Reduced motion: hold a calm, readable frame of the cycle (mid-inference, DB half full).
    const t = reduce ? 0.47 : (time % CYCLE) / CYCLE;
    const cycle = reduce ? 2 : Math.floor(time / CYCLE);

    /* Packets */
    const fly = (i: number, curve: THREE.Curve<THREE.Vector3>, u: number, reverse = false) => {
      const pk = packets.current[i];
      if (!pk.mesh || !pk.halo) return;
      const on = u >= 0 && !reduce;
      const k = on ? Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.5 + 0.0001) : 0;
      if (on) curve.getPointAt(reverse ? 1 - u : u, pk.mesh.position);
      pk.halo.position.copy(pk.mesh.position);
      pk.mesh.scale.setScalar(on ? 1.3 : 0.0001);
      pk.halo.scale.setScalar(on ? 0.55 + 0.1 * Math.sin(time * 20) : 0.0001);
      (pk.halo.material as THREE.SpriteMaterial).opacity = on ? 0.9 * gain * (0.6 + 0.4 * k) : 0;
    };
    fly(0, curves[0], seg(t, T.req));
    fly(1, curves[1], seg(t, T.fan));
    fly(2, curves[2], seg(t, T.fan));
    fly(3, curves[1], seg(t, T.dbAck), true);
    fly(4, curves[2], seg(t, T.aiRes), true);
    fly(5, curves[0], seg(t, T.res), true);

    /* API: processes the request on the way in and the response on the way out */
    const apiGlow = Math.max(bell(t, T.apiIn, 0.05), bell(t, T.apiOut, 0.05));
    spin.current += dt * (0.5 + apiGlow * 6) * (reduce ? 0 : 1);
    if (api.current) api.current.rotation.y = spin.current;
    if (ring.current) ring.current.rotation.y = -spin.current * 1.4;
    setGlow(s.api, apiGlow * 0.9);
    setGlow(s.ring, 0.1 + apiGlow * 1.2);
    if (haloApi.current) {
      haloApi.current.scale.setScalar(1.2 + apiGlow * 0.9);
      haloApi.current.material.opacity = apiGlow * 0.75 * gain;
    }

    /* DB: each write raises the fill level; after FILL_STEPS writes it flushes */
    const k = cycle % (FILL_STEPS + 1);
    const written = t >= T.write ? 1 : 0;
    const target = k === FILL_STEPS ? (t < 0.5 ? 1 : 0) : Math.min(1, (k + written) / FILL_STEPS);
    level.current = reduce ? 0.5 : damp(level.current, target, k === FILL_STEPS ? 2.5 : 6, dt);
    const h = Math.max(0.001, level.current * 0.74);
    if (fill.current) fill.current.scale.y = h;
    if (core.current) core.current.scale.y = h;
    if (surface.current) {
      surface.current.position.y = 0.01 + h;
      surface.current.visible = level.current > 0.01;
    }
    const write = bell(t, T.write + 0.02, 0.05);
    // Contents breathe gently and flare on every write.
    const breathe = reduce ? 0.5 : 0.5 + 0.5 * Math.sin(time * 2.2);
    setGlow(s.seams, 0.1 + write * 1.4);
    setOpacity(s.fill, (0.62 + breathe * 0.12 + write * 0.26) * (gain < 1 ? 0.95 : 1));
    setOpacity(s.core, 0.35 + breathe * 0.2 + write * 0.45);
    setOpacity(s.surface, 0.7 + breathe * 0.15 + write * 0.15);
    if (haloFill.current) {
      // Inner glow sits mid-way up the contents and grows with the level.
      haloFill.current.position.y = -0.38 + h * 0.5;
      haloFill.current.scale.set(1.3, 0.5 + h * 1.6, 1);
      haloFill.current.material.opacity = Math.min(1, level.current * (0.45 + breathe * 0.15) + write * 0.4) * (gain < 1 ? 1 : gain);
    }
    if (haloDb.current) {
      haloDb.current.position.y = -0.38 + h;
      haloDb.current.scale.setScalar(1.1 + write * 0.8 + breathe * 0.1);
      haloDb.current.material.opacity = Math.min(1, 0.4 * level.current + write * 0.7) * gain;
    }

    /* AI: layer-by-layer inference — nodes flare, pulses run along the weights */
    const fire = [bell(t, T.l1, 0.055), bell(t, T.l2, 0.055), bell(t, T.l3, 0.07)];
    nodeHalos.current.forEach((layer, li) =>
      layer.forEach((h) => {
        if (!h) return;
        // Tight glow, only on the layer the signal is hitting — no idle wash.
        const f = reduce ? 0.6 : fire[li];
        h.scale.setScalar(Math.max(0.0001, 0.26 + f * 0.2));
        h.material.opacity = Math.min(1, f * 1.3 * gain);
      })
    );
    const e1 = seg(t, T.e1);
    const e2 = seg(t, T.e2);
    edgePulses.current.forEach((pulse, i) => {
      if (!pulse) return;
      const first = i < EDGES1.length;
      const [a, b] = first ? EDGES1[i] : EDGES2[i - EDGES1.length];
      const u = first ? e1 : e2;
      const on = u >= 0 && !reduce;
      if (on) pulse.position.lerpVectors(a, b, u);
      pulse.scale.setScalar(on ? 0.15 : 0.0001);
      pulse.material.opacity = on ? 0.95 * gain * Math.sin(u * Math.PI) : 0;
    });
    if (nn.current) nn.current.rotation.y = reduce ? 0 : Math.sin(time * 0.6) * 0.3;

    /* UI: the browser's own loop — hop to a target, click, load, render */
    const uiLoop = reduce ? 0 : Math.floor(time / UI_CYCLE);
    const ut = reduce ? 0.45 : (time % UI_CYCLE) / UI_CYCLE;
    const from = TARGETS[(uiLoop + TARGETS.length - 1) % TARGETS.length];
    const goal = TARGETS[uiLoop % TARGETS.length];
    const loading = ut >= U.load && ut < U.resp;
    const rendered = ut >= U.resp;
    const paint = bell(ut, U.resp + 0.08, 0.14);
    setGlow(s.ui, 0.05 + paint * 1.3);
    // The pipeline's own response still lights the whole window when it arrives.
    const arrive = bell(t, T.uiIn + 0.03, 0.06);
    if (haloUi.current) {
      haloUi.current.scale.setScalar(2.2 + arrive * 0.8);
      haloUi.current.material.opacity = arrive * 0.3 * gain;
    }
    // Screen breathes softly, brighter while the page paints.
    const glowGain = theme === "dark" ? 1 : 0.35;
    setGlow(s.screen, (0.008 + (reduce ? 0.5 : 0.5 + 0.5 * Math.sin(time * 1.6)) * 0.012 + paint * 0.08) * glowGain);

    // Cursor: glides to the target in an arc, clicks, then idles with a tiny hover.
    if (cursor.current) {
      const k = reduce ? 1 : smooth(seg(ut, U.move) < 0 ? 1 : seg(ut, U.move));
      const arc = Math.sin(k * Math.PI) * 0.08;
      const idle = reduce ? 0 : Math.sin(time * 3) * 0.008 * smooth((ut - 0.3) / 0.2);
      cursor.current.position.set(
        THREE.MathUtils.lerp(from.x, goal.x, k) - arc + idle,
        THREE.MathUtils.lerp(from.y, goal.y, k) + arc + idle * 0.6,
        0.112 - bell(ut, U.click, 0.04) * 0.012
      );
    }

    // Click: the button (or the clicked card) presses in and glows.
    const press = reduce ? 0 : bell(ut, U.click + 0.01, 0.05);
    const btnPress = goal.card < 0 ? press : 0;
    if (btn.current) {
      btn.current.position.z = -btnPress * 0.022;
      btn.current.scale.y = 1 - btnPress * 0.45;
    }
    setGlow(s.btn, 0.15 + btnPress * 2.2 + paint * 0.4);
    if (haloBtn.current) {
      haloBtn.current.scale.setScalar(0.5 + btnPress * 0.5);
      haloBtn.current.material.opacity = btnPress * 0.9 * gain;
    }

    // Loading bar: races ahead, stalls near the end like a real browser, completes on response.
    if (load.current) {
      let prog = 0;
      let op = 0;
      if (loading) {
        prog = 0.86 * (1 - Math.exp(-(ut - U.load) * 9));
        op = 1;
      } else if (rendered) {
        prog = 0.86 + 0.14 * clamp01((ut - U.resp) / 0.04);
        op = 1 - clamp01((ut - U.resp - 0.06) / 0.08);
      }
      load.current.scale.x = Math.max(0.0001, prog * 1.86);
      setOpacity(s.load, op);
    }

    // Lock + favicon: favicon pulses while loading; the lock flashes when the response lands.
    const lockFlash = bell(ut, U.resp + 0.04, 0.07);
    setGlow(s.lock, 0.05 + (loading && !reduce ? 0.5 + 0.5 * Math.sin(time * 9) : 0) * 0.8 + lockFlash * 2.5);
    if (haloLock.current) {
      haloLock.current.scale.setScalar(0.22 + lockFlash * 0.25);
      haloLock.current.material.opacity = lockFlash * gain;
    }

    // Hero lines: clear to stubs on click, then type back in on response.
    lines.current.forEach((ln, i) => {
      if (!ln) return;
      const L = HERO_LINES[i];
      let f = 1;
      if (reduce) f = 0.18 + 0.82 * (i % 2 ? 0.6 : 1);
      else if (loading) f = 1 - 0.82 * smooth((ut - U.load) / 0.1);
      else if (rendered) {
        const ts = U.resp + 0.02 + i * 0.035;
        f = 0.18 + 0.82 * clamp01((ut - ts) / 0.14);
        f = Math.ceil(f * 14) / 14; // stepped, like characters typing in
      }
      ln.scale.x = Math.max(0.0001, L.w * Math.min(1, f));
    });

    // Cards: the clicked card squishes; all shimmer while loading, then pop in one by one.
    cards.current.forEach((cd, i) => {
      if (!cd) return;
      const start = U.resp + 0.02 + i * 0.06;
      let sc = 1 - (goal.card === i ? press * 0.08 : 0);
      let glow = goal.card === i ? press * 0.8 : 0;
      if (loading) {
        sc = 1 - 0.06 * smooth((ut - U.load) / 0.12);
        glow = 0.04 + 0.08 * (0.5 + 0.5 * Math.sin(time * 6 - i * 0.9));
      } else if (rendered && !reduce) {
        sc = ut < start ? 0.94 : 0.94 + 0.06 * easeOutBack((ut - start) / 0.14);
        glow = ut < start ? 0.06 : bell(ut, start + 0.04, 0.1) * 1.1;
      }
      cd.scale.setScalar(sc);
      setGlow(s.cards[i], glow * glowGain);
    });

    // Sheen sweeps across the glass as the page renders.
    const sweep = seg(ut, [U.resp + 0.03, U.resp + 0.22]);
    setMapX(s.sheen, sweep < 0 ? -1 : 0.9 - sweep * 1.8);
    setOpacity(s.sheen, sweep < 0 ? 0 : 0.32 * Math.sin(sweep * Math.PI) * gain);

    // Window leans toward the pointer.
    if (win.current) {
      win.current.rotation.y = damp(win.current.rotation.y, 0.4 + pointer.x * 0.22, 4, dt);
      win.current.rotation.x = damp(win.current.rotation.x, -pointer.y * 0.14, 4, dt);
    }

    /* Whole assembly: pointer parallax + scroll lift */
    const r = root.current;
    if (r) {
      r.rotation.y = damp(r.rotation.y, -0.18 + pointer.x * 0.3 + p * 0.4, 3, dt);
      r.rotation.x = damp(r.rotation.x, 0.12 - pointer.y * 0.15 - p * 0.3, 3, dt);
      r.position.y = damp(r.position.y, p * 1.8, 4, dt);
      const sc = Math.min(0.8, aspect * 0.62) * (1 - p * 0.2);
      r.scale.setScalar(damp(r.scale.x, sc, 4, dt));
    }
  });

  return (
    <>
      {/* Offset up and right so the assembly clears the headline and the CTAs. */}
      <group position={[0.35, 0.45, 0]}>
        <group ref={root}>
          {/* UI — browser window */}
          <Float speed={reduce ? 0 : 1.4} floatIntensity={0.5} rotationIntensity={0.15}>
            <group position={POS.ui}>
              {/* Children use Sculta's coordinates directly: x right, y up, z toward the viewer. */}
              <group ref={win} rotation={[0, 0.4, 0]}>
                <mesh geometry={g.win} material={m.gunmetal} rotation={UP} />
                <mesh geometry={g.win_screen} material={s.screen} rotation={UP} />
                <mesh geometry={g.win_dots} material={m.ember} rotation={UP} />
                <mesh geometry={g.win_tab} material={s.panelHi} rotation={UP} />
                <mesh geometry={g.win_fav} material={s.lock} rotation={UP} />
                <mesh geometry={g.win_page} material={s.panel} rotation={UP} />
                <mesh geometry={g.win_lock} material={s.lock} rotation={UP} />
                <sprite ref={haloLock} material={s.haloLock} position={[-0.68, 0.515, 0.13]} scale={0.0001} />
                <mesh ref={load} geometry={g.win_load} material={s.load} rotation={UP} position={[-0.93, 0.462, 0.082]} />

                {/* Hero copy on the page */}
                {HERO_LINES.map((L, i) => (
                  <mesh
                    key={`ln${i}`}
                    ref={(el) => void (lines.current[i] = el)}
                    geometry={g.win_line}
                    material={L.accent ? s.ui : s.muted}
                    rotation={UP}
                    position={[-0.82, L.y, 0.095]}
                    scale={[L.w, 1, L.h]}
                  />
                ))}

                {/* Call-to-action button */}
                <group position={[0.5, 0.18, 0.084]}>
                  <mesh ref={btn} geometry={g.win_btn} material={s.btn} rotation={UP} />
                  <sprite ref={haloBtn} material={s.haloBtn} position={[0, 0, 0.06]} scale={0.0001} />
                </group>

                {/* Card grid */}
                {CARD_X.map((x, i) => (
                  <group key={`cd${i}`} ref={(el) => void (cards.current[i] = el)} position={[x, -0.4, 0.084]}>
                    <mesh geometry={g.win_card} material={s.cards[i]} rotation={UP} />
                    <mesh geometry={g.win_line} material={s.panelHi} rotation={UP} position={[-0.225, 0.075, 0.03]} scale={[0.45, 1, 3.6]} />
                    <mesh geometry={g.win_line} material={s.muted} rotation={UP} position={[-0.225, -0.07, 0.03]} scale={[0.34, 1, 0.7]} />
                    <mesh geometry={g.win_line} material={s.muted} rotation={UP} position={[-0.225, -0.12, 0.03]} scale={[0.22, 1, 0.7]} />
                  </group>
                ))}

                <mesh ref={cursor} geometry={g.win_cursor} material={s.cursor} rotation={UP} position={[0.86, -0.13, 0.112]} />

                {/* Glass: a faint fixed reflection, plus a sheen that sweeps on each render */}
                <mesh position={[0, 0, 0.13]} material={s.glass} renderOrder={3}>
                  <planeGeometry args={[1.9, 1.32]} />
                </mesh>
                <mesh position={[0, 0, 0.132]} material={s.sheen} renderOrder={4}>
                  <planeGeometry args={[1.9, 1.32]} />
                </mesh>
                <sprite ref={haloUi} material={s.haloUi} position={[0, 0, 0.15]} />
              </group>
              <mesh geometry={g.lbl_ui} material={m.chrome} rotation={UP} position={[0, -0.92, 0]} />
            </group>
          </Float>

          {/* API — hex hub with a counter-rotating ring */}
          <group position={POS.api}>
            <group rotation={[0.55, 0, 0]}>
              <mesh ref={api} geometry={g.api} material={s.api} position={[0, -0.15, 0]} />
              <mesh ref={ring} geometry={g.api_ring} material={s.ring} position={[0, -0.15, 0]} />
            </group>
            <sprite ref={haloApi} material={s.haloApi} />
            <mesh geometry={g.lbl_api} material={m.chrome} rotation={UP} position={[0, -0.75, 0.1]} />
          </group>

          {/* DB — translucent platters with a rising fill */}
          <Float speed={reduce ? 0 : 1.2} floatIntensity={0.3} rotationIntensity={0}>
            <group position={POS.db}>
              <group rotation={[0.3, 0, 0]} position={[0, -0.38, 0]}>
                <mesh ref={core} geometry={coreGeo} material={s.core} position={[0, 0.01, 0]} renderOrder={1} />
                <mesh ref={fill} geometry={fillGeo} material={s.fill} position={[0, 0.01, 0]} renderOrder={1} />
                <mesh ref={surface} geometry={surfaceGeo} material={s.surface} renderOrder={1} />
                <mesh geometry={g.db} material={s.shell} renderOrder={2} />
                <mesh geometry={g.db_seams} material={s.seams} />
              </group>
              <sprite ref={haloFill} material={s.haloFill} position={[0, 0, 0.32]} />
              <sprite ref={haloDb} material={s.haloDb} position={[0, 0, 0.3]} />
              <mesh geometry={g.lbl_db} material={m.chrome} rotation={UP} position={[0, -0.72, 0.35]} />
            </group>
          </Float>

          {/* AI/ML — neural network */}
          <Float speed={reduce ? 0 : 1.6} floatIntensity={0.6} rotationIntensity={0}>
            <group position={POS.ai}>
              <group ref={nn} scale={0.8}>
                <mesh geometry={g.nn_nodes} material={m.irid} />
                <mesh geometry={g.nn_edges} material={m.violet} />
                {LAYERS.map((layer, li) =>
                  layer.map((pos, ni) => (
                    <sprite
                      key={`n${li}-${ni}`}
                      ref={(el) => void (nodeHalos.current[li][ni] = el)}
                      material={s.nodeHalos[li][ni]}
                      position={pos}
                    />
                  ))
                )}
                {[...EDGES1, ...EDGES2].map((_, i) => (
                  <sprite key={`e${i}`} ref={(el) => void (edgePulses.current[i] = el)} material={s.edgeHalos[i]} />
                ))}
              </group>
              <mesh geometry={g.lbl_ai} material={m.chrome} rotation={UP} position={[0, -0.82, 0]} />
            </group>
          </Float>

          {/* Pipes + packets */}
          {tubes.map((geo, i) => (
            <mesh key={i} geometry={geo} material={m.violet} />
          ))}
          {PACKETS.map((i) => {
            const res = i >= 3;
            return (
              <group key={`p${i}`}>
                <mesh
                  ref={(el) => void (packets.current[i].mesh = el)}
                  geometry={g.packet}
                  material={res ? s.res : s.req}
                  scale={0.0001}
                />
                <sprite
                  ref={(el) => void (packets.current[i].halo = el)}
                  material={s.packetHalos[i]}
                  scale={0.0001}
                />
              </group>
            );
          })}
        </group>
      </group>
      <Sparkles
        count={36}
        scale={[6, 4, 3]}
        size={2}
        speed={reduce ? 0 : 0.3}
        color={theme === "dark" ? "#c8f03c" : "#5b45f0"}
        opacity={0.6}
      />
    </>
  );
}

preloadModel("stack");

"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { damp, haloTexture, useMats, useModel } from "./kit";
import { useThemeValue } from "@/lib/client";
import { TEETH, outputRpm, type Sim } from "@/lib/gearbox";

/* ─────────── Layout (scene units; shafts run along X) ─────────── */
const C = -1.08; // countershaft sits one centre distance below the main shaft: m·(z1+z2)/2 = 0.06·36/2
const X_IN = -0.95;
const PAIRS_X = [-0.45, 0.05, 0.55, 1.05];
const ENGINE_X = -2.05;
const FLY_X = -1.42;
const PLATES_X = [-1.22, 1.32];
const WHEEL_X = 1.9;
const COLLAR_N = (PAIRS_X[1] + PAIRS_X[2]) / 2;
const CRANK_R = 0.11;
const ROD_L = 0.34;
const CYL = [
  { x: ENGINE_X - 0.2, sign: 1 }, // throw up at crank angle 0
  { x: ENGINE_X + 0.2, sign: -1 }, // throw down
];

/*
 * Everything turns at its TRUE speed (the tach is the truth). A 60 Hz screen can't show
 * 117 piston strokes a second sharply, so fast parts get motion blur like a camera's
 * exposure: pistons, rods and crank are drawn at several instants across each frame;
 * gears, flywheel and wheel fade into spinning discs once their teeth pass too fast to see.
 */
const RAD_PER_RPM = (2 * Math.PI) / 60;
const TAU = Math.PI * 2;
const GHOSTS = 10; // engine poses per frame
const BLUR_STEPS = 24; // wheel-stripe copies: overlap into a continuous streak at full sweep
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** How blurred a toothed part looks: 0 while each tooth is visible, 1 once ~1.5 teeth pass per frame. */
const toothBlur = (omega: number, shutter: number, teeth: number) => clamp01((Math.abs(omega) * shutter * teeth) / TAU - 0.4);
/** Outer radius of a module-0.06 gear: m·(z+2)/2. */
const outerR = (z: number) => 0.03 * (z + 2);

const GEAR_PART = { 12: "g12", 14: "g14", 15: "g15", 18: "g18", 21: "g21", 22: "g22", 24: "g24" } as const;
type Teeth = keyof typeof GEAR_PART;

/**
 * Mesh phase for a driven gear (Sculta's convention: tooth 0 on +X, partner at +X,
 * rotated half a tooth when its count is even).
 */
const meshOffset = (z: number) => (z % 2 === 0 ? Math.PI / z : 0);

/** Gears are modelled with their axis on Z (glTF Y); this turns that axis onto the shafts (X). */
const ON_SHAFT = [0, 0, -Math.PI / 2] as const;

const setGlow = (mat: THREE.Material, v: number) => void ((mat as THREE.MeshPhysicalMaterial).emissiveIntensity = v);
const setOpacity = (mat: THREE.Material, v: number) => void (mat.opacity = v);

function useGearboxMats(m: ReturnType<typeof useMats>, dark: boolean) {
  const mats = useMemo(() => {
    const glow = dark ? "#c8f03c" : "#5b45f0";
    const clone = (base: THREE.Material, emissive: string) => {
      const mat = (base as THREE.MeshPhysicalMaterial).clone();
      mat.emissive = new THREE.Color(emissive);
      mat.emissiveIntensity = 0;
      return mat;
    };
    const ghost = (base: THREE.Material) => {
      const mat = base.clone();
      mat.transparent = true;
      mat.opacity = 0;
      mat.depthWrite = false;
      return mat;
    };
    const flash = () =>
      new THREE.SpriteMaterial({
        map: haloTexture(),
        color: dark ? "#ffb070" : "#e2582a",
        transparent: true,
        depthWrite: false,
        opacity: 0,
        blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending,
      });
    return {
      pairs: PAIRS_X.map(() => clone(m.chrome, glow)),
      counter: PAIRS_X.map(() => clone(m.gunmetal, glow)),
      input: clone(m.violet, dark ? "#8b7bff" : "#5b45f0"),
      collar: clone(m.volt, glow),
      mark: clone(m.volt, glow),
      smear: new THREE.MeshBasicMaterial({
        color: glow,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
      ring: new THREE.MeshBasicMaterial({
        color: glow,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
      rimBlur: new THREE.MeshStandardMaterial({
        color: dark ? "#2a2d34" : "#5a5e68",
        metalness: 0.6,
        roughness: 0.45,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
      // Motion-blur materials: transparent copies of the engine parts and gear "discs".
      pistonGhost: ghost(m.chrome),
      rodGhost: ghost(m.gunmetal),
      crankGhost: ghost(m.gunmetal),
      flyDisc: ghost(m.gunmetal),
      inputDisc: ghost(clone(m.violet, dark ? "#8b7bff" : "#5b45f0")),
      pairDiscs: PAIRS_X.map(() => ghost(clone(m.chrome, glow))),
      counterDiscs: PAIRS_X.map(() => ghost(clone(m.gunmetal, glow))),
      block: clone(m.glass, "#ff5a2a"),
      wheel: clone(m.ink, "#ff4a1a"),
      plugs: clone(m.ember, "#ff7a45"),
      flashes: CYL.map(flash),
    };
  }, [m, dark]);
  useEffect(
    () => () => {
      Object.values(mats)
        .flat()
        .forEach((v) => v.dispose());
    },
    [mats]
  );
  return mats;
}

/**
 * The simulated gearbox: a two-cylinder engine (slider-crank kinematics) driving a
 * four-speed constant-mesh gearbox, all at true speed with motion blur. The engaged pair
 * glows, the shift collar slides to it, and each cylinder fires as it passes TDC.
 */
export default function GearboxScene({ sim }: { sim: Sim }) {
  const g = useModel("gearbox");
  const m = useMats();
  const dark = useThemeValue() === "dark";
  const s = useGearboxMats(m, dark);

  const crank = useRef<THREE.Mesh>(null);
  const fly = useRef<THREE.Mesh>(null);
  const inGear = useRef<THREE.Mesh>(null);
  const cGears = useRef<(THREE.Mesh | null)[]>([]);
  const oGears = useRef<(THREE.Mesh | null)[]>([]);
  const collar = useRef<THREE.Group>(null);
  const collarSpin = useRef<THREE.Mesh>(null);
  const wheel = useRef<THREE.Mesh>(null);
  const sharpMark = useRef<THREE.Mesh>(null);
  const smears = useRef<(THREE.Mesh | null)[]>([]);
  const rimBlur = useMemo(() => new THREE.CylinderGeometry(0.275, 0.275, 0.1, 48), []);
  // A full turn per frame smears the stripe into rings: one on each face, one around the tyre.
  const ringGeo = useMemo(() => {
    const face = (y: number) => new THREE.RingGeometry(0.03, 0.42, 64).rotateX(-Math.PI / 2).translate(0, y, 0);
    const band = new THREE.CylinderGeometry(0.39, 0.39, 0.19, 64, 1, true);
    return [face(0.101), face(-0.101), band];
  }, []);
  const pistons = useRef<(THREE.Mesh | null)[]>([]);
  const pistonGhosts = useRef<(THREE.Mesh | null)[][]>([[], []]);
  const rodGhosts = useRef<(THREE.Mesh | null)[][]>([[], []]);
  const crankGhosts = useRef<(THREE.Mesh | null)[]>([]);
  const fire = useRef([0, 0]);
  const firedSeen = useRef([0, 0]);
  const discGeo = useMemo(() => {
    const out: Record<number, THREE.CylinderGeometry> = {};
    for (const z of [12, 14, 15, 18, 21, 22, 24]) out[z] = new THREE.CylinderGeometry(outerR(z), outerR(z), 0.165, 48);
    return out;
  }, []);
  const flyDiscGeo = useMemo(() => new THREE.CylinderGeometry(0.46, 0.46, 0.055, 56), []);
  const rods = useRef<(THREE.Mesh | null)[]>([]);
  const flashes = useRef<(THREE.Sprite | null)[]>([]);
  const root = useRef<THREE.Group>(null);
  const ang = useRef({ glow: [0, 0, 0, 0], collarGlow: 0, heat: 0 });

  useFrame((state, dt) => {
    const a = ang.current;
    const shutter = Math.min(dt, 1 / 30); // exposure: one frame
    // Every angle comes straight from the physics: crank, gearbox input (after the clutch), output.
    const wE = sim.omega; // crank, rad/s (true)
    const wIn = sim.omegaIn; // gearbox input shaft, rad/s
    const wOut = outputRpm(sim) * RAD_PER_RPM; // output shaft, rad/s (true)
    const th = sim.theta;
    const thIn = sim.thetaIn;
    const sweepE = Math.min(TAU, Math.abs(wE) * shutter); // crank angle swept this frame
    const blurE = clamp01((sweepE - 0.12) / 0.5);
    const dir = wE >= 0 ? 1 : -1;

    // Engine: slider-crank kinematics for one crank angle.
    const pose = (cyl: (typeof CYL)[number], t: number, rod: THREE.Object3D | null, piston: THREE.Object3D | null) => {
      const py = cyl.sign * CRANK_R * Math.cos(t);
      const pz = cyl.sign * CRANK_R * Math.sin(t);
      const pin = py + Math.sqrt(ROD_L * ROD_L - pz * pz);
      if (rod) {
        rod.position.set(cyl.x, py, pz);
        rod.rotation.x = Math.atan2(-pz, pin - py);
      }
      if (piston) piston.position.set(cyl.x, pin - 0.04, 0);
    };
    if (crank.current) {
      crank.current.rotation.x = th;
      crank.current.visible = blurE < 0.6;
    }
    crankGhosts.current.forEach((cg, k) => {
      if (!cg) return;
      cg.visible = blurE > 0;
      cg.rotation.x = th - (dir * sweepE * k) / (GHOSTS - 1);
    });
    CYL.forEach((cyl, i) => {
      pose(cyl, th, rods.current[i], pistons.current[i]);
      if (pistons.current[i]) pistons.current[i]!.visible = blurE < 0.6;
      if (rods.current[i]) rods.current[i]!.visible = blurE < 0.6;
      // Ghost poses spread over the angle swept during this frame (the exposure).
      for (let k = 0; k < GHOSTS; k++) {
        const t = th - (dir * sweepE * k) / (GHOSTS - 1);
        const pg = pistonGhosts.current[i][k];
        const rg = rodGhosts.current[i][k];
        if (pg) pg.visible = blurE > 0;
        if (rg) rg.visible = blurE > 0;
        if (blurE > 0) pose(cyl, t, rg, pg);
      }
      // Combustion: a flash each time the physics fires this cylinder, as bright as the charge it
      // burned. At high rpm it fires several times per frame, so the flashes merge into a glow.
      const c = sim.cyl[i];
      const fired = c.fired !== firedSeen.current[i];
      firedSeen.current[i] = c.fired;
      fire.current[i] = fired ? Math.min(1, 0.25 + c.charge) : fire.current[i] * Math.exp(-dt * 22);
      const f = fire.current[i];
      const sp = flashes.current[i];
      if (sp) sp.scale.setScalar(0.25 + f * 0.35);
      setOpacity(s.flashes[i], f * (dark ? 1 : 0.7));
    });
    setOpacity(s.pistonGhost, blurE * 0.22);
    setOpacity(s.rodGhost, blurE * 0.2);
    setOpacity(s.crankGhost, blurE * 0.22);
    setGlow(s.plugs, sim.engine === "running" ? 0.1 + sim.throttle * 1.5 : 0);
    if (fly.current) fly.current.rotation.y = th;
    setOpacity(s.flyDisc, toothBlur(wE, shutter, 56) * 0.85);

    // Gearbox kinematics: input drives the countershaft; each output gear free-wheels on
    // the main shaft at its own speed — only the engaged one is locked by the collar.
    const [zi, zc0] = TEETH.input;
    const thC = meshOffset(zc0) - (zi / zc0) * thIn;
    const wC = (zi / zc0) * wIn;
    if (inGear.current) inGear.current.rotation.y = thIn;
    if (cGears.current[4]) cGears.current[4].rotation.y = thC;
    setOpacity(s.inputDisc, Math.max(toothBlur(wIn, shutter, zi), toothBlur(wC, shutter, zc0)) * 0.7);
    TEETH.speeds.forEach(([zc, zo], k) => {
      const c = cGears.current[k];
      if (c) c.rotation.y = thC;
      const o = oGears.current[k];
      if (o) o.rotation.y = (meshOffset(zc) - thC) * (zc / zo);
      setOpacity(s.counterDiscs[k], toothBlur(wC, shutter, zc) * 0.7);
      setOpacity(s.pairDiscs[k], toothBlur(wC * (zc / zo), shutter, zo) * 0.7);
      a.glow[k] = damp(a.glow[k], sim.gear === k + 1 ? 1 : 0, 8, dt);
      const gl = a.glow[k] * (dark ? 0.55 : 0.35) * (0.75 + 0.25 * sim.throttle);
      setGlow(s.pairs[k], gl);
      setGlow(s.counter[k], gl);
      setGlow(s.pairDiscs[k], gl);
      setGlow(s.counterDiscs[k], gl);
    });
    setGlow(s.input, 0.08 + sim.throttle * 0.25);
    setGlow(s.inputDisc, 0.08 + sim.throttle * 0.25);

    // Shift collar slides to the engaged gear's dog teeth (centre = neutral).
    if (collar.current) {
      const target = sim.gear > 0 ? PAIRS_X[sim.gear - 1] - 0.24 : COLLAR_N;
      collar.current.position.x = damp(collar.current.position.x, target, 14, dt);
    }
    if (collarSpin.current) collarSpin.current.rotation.y = sim.thetaOut;
    a.collarGlow = damp(a.collarGlow, sim.clutch > 0 ? 1.6 : 0.15, 10, dt);
    setGlow(s.collar, a.collarGlow);

    // Wheel (keyed to the output shaft): the stripe smears into a streak, then a ring.
    if (wheel.current) wheel.current.rotation.y = sim.thetaOut;
    const sweep = Math.min(TAU, Math.abs(wOut) * shutter);
    const blur = clamp01((sweep - 0.15) / 0.5);
    setGlow(s.mark, (dark ? 0.7 : 0.4) * (1 - blur));
    if (sharpMark.current) sharpMark.current.visible = blur < 1;
    smears.current.forEach((sm, i) => {
      if (!sm) return;
      sm.visible = blur > 0;
      sm.rotation.y = -(sweep * i) / (BLUR_STEPS - 1);
    });
    // Equal light per copy: brightness then falls with the swept arc, like a real exposure.
    // Past half a turn per frame the streak closes into a continuous ring.
    const ringMix = clamp01((sweep - Math.PI) / Math.PI);
    setOpacity(s.smear, blur * (1 - ringMix) * Math.min(0.9, 4 / (BLUR_STEPS - 1)));
    setOpacity(s.ring, ringMix * (dark ? 0.3 : 0.4));
    setOpacity(s.rimBlur, Math.min(0.92, Math.max(0, (sweep - 0.4) / 1.2)));

    // Brakes: the wheel glows with the heat the brakes have soaked up (physics: ∫F·v dt).
    setGlow(s.wheel, Math.min(1, sim.brakeHeat) * (dark ? 1.6 : 1.1));

    // Rev limiter: the block heats up red while the ignition cuts.
    a.heat = damp(a.heat, sim.limiter > 0 ? 1 : 0, 12, dt);
    setGlow(s.block, a.heat * 1.2);

    // A gentle idle sway keeps the 3/4 view alive.
    if (root.current) root.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.06;
  });

  return (
    <group ref={root} scale={0.72}>
      <group position={[0.12, 0.62, 0]}>
        {/* Engine */}
        <mesh ref={crank} geometry={g.crank} material={m.gunmetal} position={[ENGINE_X, 0, 0]} />
        {Array.from({ length: GHOSTS }, (_, k) => (
          <mesh
            key={`cg${k}`}
            ref={(el) => void (crankGhosts.current[k] = el)}
            geometry={g.crank}
            material={s.crankGhost}
            position={[ENGINE_X, 0, 0]}
            visible={false}
          />
        ))}
        {CYL.map((cyl, i) => (
          <group key={`cyl${i}`}>
            <mesh ref={(el) => void (pistons.current[i] = el)} geometry={g.piston} material={m.chrome} />
            <mesh ref={(el) => void (rods.current[i] = el)} geometry={g.rod} material={m.gunmetal} />
            {Array.from({ length: GHOSTS }, (_, k) => (
              <group key={`gh${k}`}>
                <mesh
                  ref={(el) => void (pistonGhosts.current[i][k] = el)}
                  geometry={g.piston}
                  material={s.pistonGhost}
                  visible={false}
                />
                <mesh
                  ref={(el) => void (rodGhosts.current[i][k] = el)}
                  geometry={g.rod}
                  material={s.rodGhost}
                  visible={false}
                />
              </group>
            ))}
            <sprite
              ref={(el) => void (flashes.current[i] = el)}
              material={s.flashes[i]}
              position={[cyl.x, 0.6, 0]}
            />
          </group>
        ))}
        <mesh geometry={g.block} material={s.block} position={[ENGINE_X, 0, 0]} renderOrder={2} />
        <mesh geometry={g.plugs} material={s.plugs} position={[ENGINE_X, 0, 0]} />
        <group position={[FLY_X, 0, 0]} rotation={ON_SHAFT}>
          <mesh ref={fly} geometry={g.fly} material={m.gunmetal} />
          <mesh geometry={flyDiscGeo} material={s.flyDisc} renderOrder={3} />
        </group>

        {/* Shafts */}
        <mesh geometry={g.shaft} material={m.chrome} position={[-1.25, 0, 0]} scale={[0.8, 1, 1]} />
        <mesh geometry={g.shaft} material={m.chrome} position={[0.55, 0, 0]} scale={[2.8, 1, 1]} />
        <mesh geometry={g.shaft} material={m.gunmetal} position={[0.05, C, 0]} scale={[2.6, 1, 1]} />

        {/* Input (constant-mesh) pair */}
        <group position={[X_IN, 0, 0]} rotation={ON_SHAFT}>
          <mesh ref={inGear} geometry={g[GEAR_PART[TEETH.input[0] as Teeth]]} material={s.input} />
          <mesh geometry={discGeo[TEETH.input[0]]} material={s.inputDisc} renderOrder={3} />
        </group>
        <group position={[X_IN, C, 0]} rotation={ON_SHAFT}>
          <mesh
            ref={(el) => void (cGears.current[4] = el)}
            geometry={g[GEAR_PART[TEETH.input[1] as Teeth]]}
            material={s.input}
          />
          <mesh geometry={discGeo[TEETH.input[1]]} material={s.inputDisc} renderOrder={3} />
        </group>

        {/* Speed pairs: countershaft gear below, output gear on the main shaft */}
        {TEETH.speeds.map(([zc, zo], k) => (
          <group key={`pair${k}`}>
            <group position={[PAIRS_X[k], C, 0]} rotation={ON_SHAFT}>
              <mesh
                ref={(el) => void (cGears.current[k] = el)}
                geometry={g[GEAR_PART[zc as Teeth]]}
                material={s.counter[k]}
              />
              <mesh geometry={discGeo[zc]} material={s.counterDiscs[k]} renderOrder={3} />
            </group>
            <group position={[PAIRS_X[k], 0, 0]} rotation={ON_SHAFT}>
              <mesh
                ref={(el) => void (oGears.current[k] = el)}
                geometry={g[GEAR_PART[zo as Teeth]]}
                material={s.pairs[k]}
              />
              <mesh geometry={discGeo[zo]} material={s.pairDiscs[k]} renderOrder={3} />
            </group>
          </group>
        ))}

        {/* Shift collar */}
        <group ref={collar} position={[COLLAR_N, 0, 0]}>
          <group rotation={ON_SHAFT}>
            <mesh ref={collarSpin} geometry={g.collar} material={s.collar} />
          </group>
        </group>

        {/* Housing plates, output wheel, base */}
        {PLATES_X.map((x) => (
          <mesh key={`pl${x}`} geometry={g.plate} material={m.glass} position={[x, 0, 0]} renderOrder={2} />
        ))}
        <group position={[WHEEL_X, 0, 0]} rotation={ON_SHAFT}>
          <mesh ref={wheel} geometry={g.wheel} material={s.wheel}>
            <mesh ref={sharpMark} geometry={g.wheel_mark} material={s.mark} />
            {Array.from({ length: BLUR_STEPS }, (_, i) => (
              <mesh
                key={`sm${i}`}
                ref={(el) => void (smears.current[i] = el)}
                geometry={g.wheel_mark}
                material={s.smear}
                visible={false}
              />
            ))}
            <mesh geometry={rimBlur} material={s.rimBlur} renderOrder={3} />
            {ringGeo.map((geo, i) => (
              <mesh key={`rg${i}`} geometry={geo} material={s.ring} renderOrder={4} />
            ))}
          </mesh>
        </group>
        <mesh geometry={g.base} material={m.ink} position={[-0.12, -1.96, 0]} scale={[1.2, 1, 1]} />
      </group>
    </group>
  );
}


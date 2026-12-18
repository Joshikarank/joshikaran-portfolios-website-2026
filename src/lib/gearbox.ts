/**
 * First-principles drivetrain for the gearbox simulation.
 *
 * Nothing here is a lookup of "what the engine should do". Each step integrates:
 *   throttle → manifold airflow (compressible orifice) → air trapped in each cylinder →
 *   gas pressure from piston geometry, compression and combustion heat release →
 *   torque on the crank (p · dV/dθ) → crank inertia, friction, starter →
 *   friction clutch (stick / slip) → constant-mesh gears → car mass, drag, rolling resistance.
 *
 * The torque curve, idle, engine braking, the start-up flare and the rock-back when it stops
 * all emerge from those equations. The ratios come from the modelled tooth counts in
 * sculpt/gearbox.sculta. Calibrated inputs (like a real engine's datasheet) are the geometry,
 * the breathing (volumetric efficiency) map, burn timing, friction and the car's parameters.
 */

/** Tooth counts: input pair, then each speed as [countershaft, output]. */
export const TEETH = {
  input: [14, 22] as const,
  speeds: [
    [12, 24],
    [15, 21],
    [18, 18],
    [21, 15],
  ] as const,
};

const INPUT_RATIO = TEETH.input[1] / TEETH.input[0];
/** Overall gearbox ratio per gear (index 0 = neutral). */
export const RATIOS = [0, ...TEETH.speeds.map(([c, o]) => INPUT_RATIO * (o / c))];

export const IDLE = 850;
export const REDLINE = 7000;
export const MAX_RPM = 8000;
export const FINAL_DRIVE = 3.9;

const TAU = Math.PI * 2;
const RPM = 60 / TAU; // rad/s → rpm
const G = 9.81;

/* ── Car ── */
const WHEEL_R = 0.3; // m
const MASS = 1150; // kg
const WHEEL_INERTIA = 4 * 1.0; // kg·m², four road wheels
const CDA_HALF_RHO = 0.42; // ½·ρ·Cd·A, N/(m/s)²
const ROLLING = 0.012;
/** Full brake pedal: as much force as the tyres can grip (μ ≈ 0.85, ABS holds it at the limit). */
const BRAKE_MAX = 0.85 * MASS * 9.81;
/** Brake discs: thermal mass (J per unit of glow) and how fast they shed heat. */
const BRAKE_HEAT_CAP = 450e3;
const BRAKE_COOL = 0.35;

/* ── Engine: inline twin, 180° crank, four-stroke ── */
const BORE = 0.1; // m
const CRANK_R = 0.048; // m (stroke 96 mm)
const ROD = 0.155; // m
const COMP = 10.5; // compression ratio
const AREA = (Math.PI / 4) * BORE * BORE;
const VD = AREA * 2 * CRANK_R; // swept volume per cylinder (≈ 0.75 L, 1.5 L in all)
const VC = VD / (COMP - 1); // clearance volume
const V_BDC = VC + VD;
const N_POLY = 1.32; // polytropic exponent (compression / expansion)
const P_ATM = 101325;
const P_EXH = 1.06 * P_ATM;
const R_AIR = 287;
const T_IN = 310; // K, intake charge
/**
 * Pressure rise from burning the trapped charge, relative to the motored pressure at TDC.
 * Fuel energy per kg of air / stoichiometric AFR, converted to pressure at constant volume
 * (γ−1)/V_c; the trapped pressure cancels, so it depends only on the cycle:
 * k = CR^(1−n) · LHV·η / (AFR·R·T) · (γ−1). η = combustion efficiency × heat kept after wall losses.
 */
const K_BURN = COMP ** (1 - N_POLY) * ((44e6 * 0.95 * 0.8) / (14.7 * R_AIR * T_IN)) * 0.3;
/** Firing TDC of each cylinder in crank angle: 180° crank, so it fires at 0° then 180°, then a 540° gap. */
const FIRE_AT = [0, Math.PI];
const J_ENGINE = 0.15; // kg·m², crank + flywheel
const J_BOX = 0.012; // kg·m², gearbox input cluster (all constant-mesh gears), at the input shaft
const CLUTCH_CAP = 340; // N·m with the clutch fully engaged
const STARTER_STALL = 260; // N·m at the crank (pinion → 56T ring gear)
const STARTER_FREE = 50; // rad/s at the crank (~480 rpm)

/* ── Intake ── */
const V_MANIFOLD = 0.0025; // m³
const THROTTLE_AREA = 0.85 * (Math.PI / 4) * 0.044 ** 2; // Cd · area of a 44 mm throttle body
const THROTTLE_LEAK = 0.006; // fraction open with the plate shut
/* Idle-air control (the ECU's idle valve): base opening + PID on averaged rpm. */
const IAC = { base: 0.003, p: 0.006, i: 0.004, d: 0.0015, dashpot: 0.012 };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Breathing: how well the cylinder fills at a given speed (tuned intake/valve timing peaks ~4,600 rpm). */
const volEff = (rpm: number) => 0.74 + 0.2 * Math.exp(-(((rpm - 4600) / 3000) ** 2));

/** Cylinder volume and dV/dθ from slider-crank geometry (α = 0 at TDC). */
function cylGeom(alpha: number) {
  const s = Math.sin(alpha);
  const c = Math.cos(alpha);
  const root = Math.sqrt(ROD * ROD - CRANK_R * CRANK_R * s * s);
  const x = CRANK_R * (1 - c) + ROD - root; // piston travel from TDC
  return {
    v: VC + AREA * x,
    dv: AREA * CRANK_R * s * (1 + (CRANK_R * c) / root),
  };
}

/** Mass flow through the throttle: compressible flow through an orifice (chokes below 0.528). */
function throttleFlow(open: number, pMan: number) {
  const pr = Math.min(1, pMan / P_ATM);
  const psi = pr < 0.528 ? 0.6847 : Math.sqrt(7 * Math.max(0, pr ** (2 / 1.4) - pr ** (2.4 / 1.4)));
  return (THROTTLE_AREA * open * P_ATM * psi) / Math.sqrt(R_AIR * T_IN);
}

/** Mechanical friction (FMEP rising with speed) as crank torque; smoothed through zero. */
const frictionTorque = (w: number) => {
  const k = Math.abs(w * RPM) / 1000;
  return (((0.75 + 0.15 * k + 0.05 * k * k) * 1e5 * 2 * VD) / (2 * TAU)) * Math.tanh(w / 0.3);
};

/** Gearbox spin losses (bearings and oil churning) at the input shaft. */
const boxDrag = (w: number) => 0.3 * Math.tanh(w / 2) + 0.004 * w;

type Cylinder = {
  pTrap: number;
  k: number;
  phi: number;
  fired: number;
  charge: number;
};

export type Sim = {
  gear: number; // 0 = neutral, 1..4
  rpm: number; // crank, rpm (negative while rocking back)
  speed: number; // m/s
  throttle: number; // pedal 0..1 (smoothed)
  rev: boolean; // input: rev held
  braking: boolean; // input: brake held
  brake: number; // brake pedal 0..1 (smoothed)
  brakeHeat: number; // brake disc temperature, 0 (cold) .. 1 (glowing)
  clutch: number; // s left in a shift
  limiter: number; // s left showing a rev-limiter spark cut
  torque: number; // N·m net at the crank (smoothed; negative = engine braking)
  blocked: number; // s left showing "over-rev blocked"
  engine: "off" | "cranking" | "running";
  phase: number; // s since the engine state last changed
  // Physical state
  theta: number; // crank angle, rad
  omega: number; // crank speed, rad/s
  thetaIn: number; // gearbox input shaft angle (after the clutch), rad
  omegaIn: number; // gearbox input shaft speed, rad/s
  thetaOut: number; // gearbox output shaft angle, rad
  pMan: number; // intake manifold pressure, Pa
  engage: number; // clutch engagement 0..1
  slip: number; // clutch slip, rad/s
  cut: boolean; // ECU spark cut (rev limiter)
  iac: number; // idle-air controller integral
  rpmAvg: number; // rpm averaged over a few firings (what the ECU regulates)
  rpmRate: number; // rpm/s of that average
  cyl: Cylinder[];
};

/** Crank angle where the two cylinders' gas springs balance: the engine comes to rest here. */
const REST = Math.PI / 2;

export const createSim = (): Sim => ({
  gear: 0,
  rpm: 0,
  speed: 0,
  throttle: 0,
  rev: false,
  braking: false,
  brake: 0,
  brakeHeat: 0,
  clutch: 0,
  limiter: 0,
  torque: 0,
  blocked: 0,
  engine: "off",
  phase: 10,
  theta: REST,
  omega: 0,
  thetaIn: 0,
  omegaIn: 0,
  thetaOut: 0,
  pMan: P_ATM,
  engage: 1,
  slip: 0,
  cut: false,
  iac: 0,
  rpmAvg: 0,
  rpmRate: 0,
  cyl: FIRE_AT.map((f) => ({
    pTrap: P_ATM,
    k: 0,
    phi: mod(REST - f + TAU, 2 * TAU),
    fired: 0,
    charge: 0,
  })),
});

/** Key on: the starter cranks until combustion takes over. Key off: fuel and spark cut. */
export function toggleEngine(s: Sim) {
  if (s.engine === "off") {
    if (Math.abs(s.omega) > 6) return; // still spinning down
    s.engine = "cranking";
  } else s.engine = "off";
  s.phase = 0;
}

/** Engine rpm the wheels would force in a given gear at the current speed. */
const wheelRpm = (s: Sim, gear: number) => (s.speed / WHEEL_R) * RATIOS[gear] * FINAL_DRIVE * RPM;

export function setRev(s: Sim, on: boolean) {
  s.rev = on;
}

export function setBrake(s: Sim, on: boolean) {
  s.braking = on;
}

const SHIFT_TIME = 0.32; // clutch out, collar moves, clutch back in

export function shift(s: Sim, dir: 1 | -1) {
  const next = Math.min(4, Math.max(0, s.gear + dir));
  if (next === s.gear) return;
  // Money-shift protection: refuse a downshift that would over-rev the engine.
  if (next > 0 && dir < 0 && wheelRpm(s, next) > REDLINE + 400) {
    s.blocked = 1.2;
    return;
  }
  s.gear = next;
  s.clutch = SHIFT_TIME;
  s.engage = 0; // clutch pedal in
  // The synchroniser brings the input cluster to the new gear's speed before the dogs engage.
  if (next > 0) s.omegaIn = (s.speed / WHEEL_R) * RATIOS[next] * FINAL_DRIVE;
}

/** Gas torque on the crank from one cylinder; latches intake closing and the spark as they pass. */
function cylinderTorque(s: Sim, c: Cylinder, i: number, spark: boolean) {
  const phi = mod(s.theta - FIRE_AT[i] + Math.PI * 2, 2 * TAU); // 0 = intake TDC, 2π = firing TDC
  const rpm = Math.abs(s.omega) * RPM;
  const advance = ((12 + 18 * clamp01(rpm / 5000)) * Math.PI) / 180;
  const burn = ((40 + 25 * clamp01(rpm / REDLINE)) * Math.PI) / 180;
  const sparkAt = 2 * Math.PI - advance;

  if (s.omega < 0) {
    // Turning backwards (rock-back): re-entering the expansion stroke from the exhaust stroke
    // closes the exhaust valve on gas at exhaust pressure, so the pressure stays continuous.
    const back = phi <= c.phi ? phi < 3 * Math.PI && 3 * Math.PI <= c.phi : false;
    if (back) {
      c.k = 0;
      c.pTrap = P_EXH;
    }
  } else if (s.omega > 0) {
    const crossed = (x: number) => (c.phi <= phi ? c.phi < x && x <= phi : c.phi < x || x <= phi);
    if (crossed(Math.PI)) {
      // Intake valve closes: trap the charge the manifold delivered.
      c.pTrap = s.pMan * volEff(rpm);
      c.k = 0;
    }
    if (crossed(sparkAt)) {
      c.k = spark ? K_BURN : 0;
      if (spark) {
        c.fired++;
        c.charge = c.pTrap / P_ATM;
      }
    }
  }
  c.phi = phi;

  const { v, dv } = cylGeom(phi);
  let p: number;
  if (phi < Math.PI)
    p = s.pMan; // intake stroke
  else if (phi < 3 * Math.PI) {
    // Compression, then combustion (Wiebe burn) and expansion.
    const x = phi - sparkAt;
    const xb = c.k > 0 && x > 0 ? 1 - Math.exp(-5 * (x / burn) ** 3) : 0;
    p = c.pTrap * (V_BDC / v) ** N_POLY * (1 + c.k * xb);
  } else p = P_EXH; // exhaust stroke
  return (p - P_ATM) * dv; // crankcase at atmospheric
}

/** One physics substep of length h. Returns the net crank torque (gas − friction). */
function substep(s: Sim, h: number, pedal: number, valve: number, spark: boolean, starter: boolean) {
  // Intake manifold: filling through the throttle, emptied by the cylinders.
  const open = Math.min(1, valve + pedal ** 1.6 * (1 - valve)) + THROTTLE_LEAK;
  const rpm = Math.abs(s.omega) * RPM;
  const intoEngine = (volEff(rpm) * s.pMan * 2 * VD * Math.abs(s.omega)) / (R_AIR * T_IN * 2 * TAU);
  s.pMan += ((R_AIR * T_IN) / V_MANIFOLD) * (throttleFlow(open, s.pMan) - intoEngine) * h;
  s.pMan = Math.min(P_ATM, Math.max(0.02 * P_ATM, s.pMan));

  let gas = 0;
  s.cyl.forEach((c, i) => (gas += cylinderTorque(s, c, i, spark)));
  const crank = gas - frictionTorque(s.omega);
  const starterT = starter ? STARTER_STALL * clamp01(1 - s.omega / STARTER_FREE) : 0;
  const te = crank + starterT;

  // Load side, seen at the gearbox input shaft.
  const ratio = s.gear > 0 ? RATIOS[s.gear] * FINAL_DRIVE : 0;
  // Brakes act at the road wheels; the work they absorb (F·v) heats the discs.
  const brakeF = (v: number) => BRAKE_MAX * s.brake * Math.tanh(v / 0.1);
  s.brakeHeat += (brakeF(s.speed) * s.speed * h) / BRAKE_HEAT_CAP;
  const resist = (v: number) => CDA_HALF_RHO * v * Math.abs(v) + MASS * G * ROLLING * Math.tanh(v / 0.2) + brakeF(v);
  const massEff = MASS + WHEEL_INERTIA / (WHEEL_R * WHEEL_R);
  let jb: number;
  let tb: number;
  if (ratio > 0) {
    jb = massEff * (WHEEL_R / ratio) ** 2 + J_BOX;
    tb = -resist(s.speed) * (WHEEL_R / ratio) - boxDrag(s.omegaIn);
  } else {
    jb = J_BOX;
    tb = -boxDrag(s.omegaIn);
  }

  // Friction clutch: locked if the torque needed to keep both sides together is within its grip.
  const cap = s.engage < 0.01 ? 0 : CLUTCH_CAP * s.engage;
  const slip = s.omega - s.omegaIn;
  let locked = false;
  if (Math.abs(slip) < 0.5) {
    const acc = (te + tb) / (J_ENGINE + jb);
    const need = te - J_ENGINE * acc;
    if (Math.abs(need) <= cap) {
      const w = (J_ENGINE * s.omega + jb * s.omegaIn) / (J_ENGINE + jb) + acc * h;
      s.omega = s.omegaIn = w;
      locked = true;
    }
  }
  if (!locked) {
    const tc = cap * Math.sign(slip || te);
    s.omega += ((te - tc) / J_ENGINE) * h;
    s.omegaIn += ((tb + tc) / jb) * h;
    // The plates' speeds crossed during this step: they meet and lock (only if they were slipping).
    if (slip !== 0 && cap > 0 && Math.sign(s.omega - s.omegaIn) === -Math.sign(slip)) {
      s.omega = s.omegaIn = (J_ENGINE * s.omega + jb * s.omegaIn) / (J_ENGINE + jb);
    }
  }
  s.slip = s.omega - s.omegaIn;

  // Car.
  if (ratio > 0) {
    if (s.omegaIn < 0) s.omegaIn = 0; // can't roll backwards (handbrake)
    s.speed = (s.omegaIn * WHEEL_R) / ratio;
  } else {
    s.speed = Math.max(0, s.speed - (resist(s.speed) / massEff) * h);
  }

  s.theta += s.omega * h;
  s.thetaIn += s.omegaIn * h;
  s.thetaOut += (s.speed / WHEEL_R) * FINAL_DRIVE * h;
  return crank;
}

export function step(s: Sim, dt: number) {
  dt = Math.min(dt, 1 / 30);
  s.clutch = Math.max(0, s.clutch - dt);
  s.limiter = Math.max(0, s.limiter - dt);
  s.blocked = Math.max(0, s.blocked - dt);
  s.phase += dt;
  s.brake += ((s.braking ? 1 : 0) - s.brake) * Math.min(1, dt * 12);
  s.brakeHeat = Math.min(1.4, s.brakeHeat * (1 - Math.min(1, dt * BRAKE_COOL)));

  const running = s.engine === "running";
  // The driver lifts off the throttle while the clutch is out for a shift.
  const pedal = s.rev && running && s.clutch === 0 ? 1 : 0;
  s.throttle += (pedal - s.throttle) * Math.min(1, dt * (pedal ? 9 : 14));
  let rpm = s.omega * RPM;

  // ECU: idle-air control holds idle (higher just after a start, the catch-and-flare), the rev
  // limiter cuts the spark at the redline.
  let valve = 0;
  if (s.engine === "cranking") valve = IAC.base;
  else if (running) {
    const target = IDLE + 300 * Math.exp(-s.phase / 0.8);
    const e = (target - s.rpmAvg) / 1000;
    // Anti-windup: don't integrate while coasting down from high revs.
    if (e > -0.3) s.iac = Math.min(0.02, Math.max(-0.01, s.iac + e * dt * IAC.i));
    // Dashpot: as the revs fall back towards idle, pre-open the valve so the manifold refills in time.
    const dashpot = s.rpmRate < -300 ? IAC.dashpot * clamp01(1 - (s.rpmAvg - target) / 1500) : 0;
    valve = Math.min(0.04, Math.max(0, IAC.base + IAC.p * e + s.iac - (IAC.d * s.rpmRate) / 1000 + dashpot));
  }
  if (rpm >= REDLINE) s.cut = true;
  else if (rpm < REDLINE - 250) s.cut = false;
  if (s.cut && running) s.limiter = 0.07;
  const spark = s.engine !== "off" && !s.cut;

  // Clutch: out during a shift; at a standstill it bites as the revs rise (like a launch), so the
  // engine never stalls. Fully in otherwise.
  let target = 1;
  if (s.clutch > 0) target = s.clutch > SHIFT_TIME / 2 ? 0 : 1 - s.clutch / (SHIFT_TIME / 2);
  if (s.gear > 0) {
    const boxRpm = (s.speed / WHEEL_R) * RATIOS[s.gear] * FINAL_DRIVE * RPM;
    // Launch: the clutch bites as the driver revs. Rolling: it stays in until the wheels would drag the
    // engine below idle (sooner under braking, the way a driver dips the clutch before stopping).
    const launch = s.throttle > 0.05 ? clamp01((rpm - 1050) / 1100) : 0;
    const floor = s.brake > 0.1 ? 1800 : 1200;
    target = Math.min(target, Math.max(launch, clamp01((boxRpm - floor) / 400)));
  }

  // Integrate in small crank-angle steps so every compression and firing is resolved.
  let t = 0;
  let net = 0;
  while (t < dt) {
    const h = Math.min(dt - t, 1e-4, 0.04 / Math.max(1, Math.abs(s.omega)));
    s.engage += (target - s.engage) * Math.min(1, h * (target < s.engage ? 40 : 9));
    net += substep(s, h, running ? s.throttle : 0, valve, spark, s.engine === "cranking") * h;
    t += h;
  }
  s.torque += (net / dt - s.torque) * Math.min(1, dt * 5);
  rpm = s.omega * RPM;
  const prevAvg = s.rpmAvg;
  s.rpmAvg += (rpm - s.rpmAvg) * Math.min(1, dt * 6);
  s.rpmRate += ((s.rpmAvg - prevAvg) / dt - s.rpmRate) * Math.min(1, dt * 8);

  // Engine state: the starter lets go once combustion carries it; it stalls if the revs collapse.
  if (s.engine === "cranking" && rpm > 700) {
    s.engine = "running";
    s.phase = 0;
  } else if (s.engine === "cranking" && s.phase > 3) {
    s.engine = "off";
    s.phase = 0;
  } else if (running && rpm < 250 && s.phase > 0.5) {
    s.engine = "off";
    s.phase = 0;
  }
  s.rpm = rpm;
}

/** Output-shaft rpm (gearbox side, before the final drive). */
export const outputRpm = (s: Sim) => (s.speed / WHEEL_R) * FINAL_DRIVE * RPM;
export const powerKw = (s: Sim) => Math.max(0, (s.torque * s.omega) / 1000);
export const kmh = (s: Sim) => s.speed * 3.6;
/** Power the brakes are turning into heat, kW. */
export const brakeKw = (s: Sim) => (BRAKE_MAX * s.brake * Math.tanh(s.speed / 0.1) * s.speed) / 1000;

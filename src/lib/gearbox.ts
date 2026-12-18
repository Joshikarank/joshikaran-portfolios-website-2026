/**
 * Physics for the gearbox simulation. The ratios come from the modelled
 * tooth counts in sculpt/gearbox.sculta, and the car behind the gearbox is a
 * small, plausible hatchback: torque curve, mass, drag and rolling resistance.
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
const WHEEL_R = 0.3; // m
const MASS = 1150; // kg
const EFFICIENCY = 0.9;
const RPM_PER_RADS = 60 / (2 * Math.PI);

/** Engine torque (N·m) at full throttle: peaks around 4,300 rpm. */
export const torqueAt = (rpm: number) => Math.max(80, 190 * (1 - ((rpm - 4300) / 5600) ** 2));

export type Sim = {
  gear: number; // 0 = neutral, 1..4
  rpm: number;
  speed: number; // m/s
  throttle: number; // 0..1 (smoothed)
  rev: boolean; // input: rev held
  clutch: number; // s left in a shift
  limiter: number; // s left in a rev-limiter cut
  torque: number; // N·m delivered
  blocked: number; // s left showing "over-rev blocked"
  engine: "off" | "cranking" | "running";
  phase: number; // s since the engine state last changed
  surge: number; // s left of the catch-and-flare when it starts
};

export const createSim = (): Sim => ({
  gear: 0,
  rpm: 0,
  speed: 0,
  throttle: 0,
  rev: false,
  clutch: 0,
  limiter: 0,
  torque: 0,
  blocked: 0,
  engine: "off",
  phase: 10, // long settled
  surge: 0,
});

/** Key on: the starter cranks the engine until it catches. Key off: fuel and spark cut. */
export function toggleEngine(s: Sim) {
  if (s.engine === "off") {
    if (Math.abs(s.rpm) > 60) return; // still spinning down
    s.engine = "cranking";
  } else s.engine = "off";
  s.phase = 0;
}

/** Engine rpm the wheels would force in a given gear at the current speed. */
const wheelRpm = (s: Sim, gear: number) => (s.speed / WHEEL_R) * RATIOS[gear] * FINAL_DRIVE * RPM_PER_RADS;

export function setRev(s: Sim, on: boolean) {
  s.rev = on;
}

export function shift(s: Sim, dir: 1 | -1) {
  const next = Math.min(4, Math.max(0, s.gear + dir));
  if (next === s.gear) return;
  // Money-shift protection: refuse a downshift that would over-rev the engine.
  if (next > 0 && dir < 0 && wheelRpm(s, next) > REDLINE + 400) {
    s.blocked = 1.2;
    return;
  }
  s.gear = next;
  s.clutch = 0.22;
}

export function step(s: Sim, dt: number) {
  dt = Math.min(dt, 1 / 30);
  s.clutch = Math.max(0, s.clutch - dt);
  s.limiter = Math.max(0, s.limiter - dt);
  s.blocked = Math.max(0, s.blocked - dt);

  s.phase += dt;
  s.surge = Math.max(0, s.surge - dt);

  const running = s.engine === "running";
  s.throttle += ((s.rev && running ? 1 : 0) - s.throttle) * Math.min(1, dt * (s.rev ? 9 : 6));
  // A brief flare as the engine catches, like a real cold start.
  const thr = s.limiter > 0 ? 0 : Math.max(s.throttle, s.surge > 0 ? 0.22 : 0);

  const drag = 0.42 * s.speed * s.speed + (s.speed > 0.05 ? MASS * 9.81 * 0.012 : 0);

  if (s.engine === "cranking") {
    // Starter motor: ~250 rpm with a pulse on each compression stroke, then it catches.
    const target = 250 + 60 * Math.sin(s.phase * 38);
    s.rpm += (target - s.rpm) * Math.min(1, dt * 12);
    s.torque = 0;
    s.speed = Math.max(0, s.speed - (drag / MASS) * dt);
    if (s.phase > 0.8) {
      s.engine = "running";
      s.phase = 0;
      s.surge = 0.35;
    }
    return;
  }

  if (!running) {
    s.torque = 0;
    if (s.gear > 0 && s.clutch === 0 && s.speed > 0.4) {
      // Rolling in gear with the key off: the wheels turn the engine, which brakes hard.
      s.rpm = wheelRpm(s, s.gear);
      const braking = (-35 * (s.rpm / 3000) * RATIOS[s.gear] * FINAL_DRIVE) / WHEEL_R;
      s.speed = Math.max(0, s.speed + ((braking - drag) / MASS) * dt);
    } else {
      // Spin-down: friction and pumping losses slow it, then it rocks back against compression.
      if (s.rpm > 90) {
        s.rpm = Math.max(90, s.rpm - (s.rpm * 1.3 + 260) * dt);
        s.phase = 0;
      } else s.rpm = s.phase > 0.9 ? 0 : 90 * Math.exp(-s.phase * 6) * Math.cos(s.phase * 16);
      s.speed = Math.max(0, s.speed - (drag / MASS) * dt);
    }
    return;
  }

  if (s.gear === 0 || s.clutch > 0) {
    // Engine free (neutral, or clutch in during a shift).
    s.rpm += (thr * 15000 - (s.rpm - IDLE) * 2.4) * dt;
    if (s.gear > 0) s.rpm += (wheelRpm(s, s.gear) - s.rpm) * Math.min(1, dt * 12);
    s.torque = torqueAt(s.rpm) * thr;
    s.speed = Math.max(0, s.speed - (drag / MASS) * dt);
  } else {
    // In gear: the engine is locked to the wheels (the clutch slips at launch).
    const locked = wheelRpm(s, s.gear);
    const slip = IDLE + thr * 1500;
    s.rpm = Math.max(locked, Math.min(slip, s.rpm + (slip - s.rpm) * Math.min(1, dt * 8)), IDLE);
    const engine = thr > 0.02 ? torqueAt(s.rpm) * thr : -22 * (s.rpm / 3000); // engine braking off-throttle
    s.torque = Math.max(0, engine);
    const force = (engine * RATIOS[s.gear] * FINAL_DRIVE * EFFICIENCY) / WHEEL_R;
    s.speed = Math.max(0, s.speed + ((force - drag) / MASS) * dt);
  }

  if (s.rpm >= REDLINE) {
    s.rpm = REDLINE;
    s.limiter = 0.07; // ignition cut: the needle bounces off the limiter
  }
  s.rpm = Math.max(IDLE * 0.98, s.rpm);
}

/** Output-shaft rpm (gearbox side, before the final drive). */
export const outputRpm = (s: Sim) => (s.speed / WHEEL_R) * FINAL_DRIVE * RPM_PER_RADS;
export const powerKw = (s: Sim) => (s.torque * s.rpm) / RPM_PER_RADS / 1000;
export const kmh = (s: Sim) => s.speed * 3.6;

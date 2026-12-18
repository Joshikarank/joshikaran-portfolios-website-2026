"use client";

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

/* ── Theme: mirrors the `dark` class on <html> so 3D materials can follow it. ── */
function subscribeTheme(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}
const getTheme = (): Theme => (document.documentElement.classList.contains("dark") ? "dark" : "light");

export function useThemeValue(): Theme {
  return useSyncExternalStore(subscribeTheme, getTheme, () => "dark");
}

/* ── Pointer: one window listener, normalised to -1..1, read inside useFrame. ── */
export const pointer = { x: 0, y: 0 };
if (typeof window !== "undefined") {
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    },
    { passive: true }
  );
}

/* ── True once hydrated on the client (false during SSR and the hydration pass). ── */
const noop = () => () => {};
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

/* ── Screen size: 3D runs only from tablet width up; phones get 2D stand-ins. ── */
const WIDE = "(min-width: 768px)";
function subscribeWide(cb: () => void) {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
export function useWideScreen() {
  return useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);
}

/* ── On phones the canvas mounts only once a scene that keeps its 3D there comes near. ── */
let stageWanted = false;
const stageListeners = new Set<() => void>();
export function wantStage() {
  if (stageWanted) return;
  stageWanted = true;
  stageListeners.forEach((cb) => cb());
}
export function useStageWanted() {
  return useSyncExternalStore(
    (cb) => {
      stageListeners.add(cb);
      return () => void stageListeners.delete(cb);
    },
    () => stageWanted,
    () => false
  );
}

/* ── Motion preference ── */
export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
export function useReducedMotion() {
  return useSyncExternalStore(subscribeReduced, reducedMotion, () => false);
}

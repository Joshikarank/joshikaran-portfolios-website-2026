"use client";

import { Canvas } from "@react-three/fiber";
import { View } from "@react-three/drei";

/**
 * `flat` disables tone mapping so the brand colours (Volt, Ultraviolet) render
 * exactly as specified instead of being desaturated by ACES.
 *
 * One fixed, full-screen WebGL canvas for the whole site. Every 3D slot on the
 * page is a drei <View> that renders into its own DOM rectangle through this
 * canvas, so we only ever hold a single GL context. Offscreen views are skipped.
 */
// Phones have dense screens but small GPUs: cap their pixel ratio lower.
const maxDpr = typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches ? 1.5 : 1.75;

export default function Stage() {
  return (
    <Canvas
      aria-hidden
      flat
      dpr={[1, maxDpr]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 20 }}
    >
      <View.Port />
    </Canvas>
  );
}

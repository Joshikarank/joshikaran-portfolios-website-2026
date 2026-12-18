"use client";

import dynamic from "next/dynamic";

/*
 * Every 3D scene is code-split: three.js and the scenes load after the page's
 * HTML and text are interactive, and each scene only when its Slot nears the
 * viewport (see Slot). Nothing 3D blocks first paint or hydration.
 */

export const StackScene = dynamic(() => import("./StackScene"), { ssr: false });
export const GearsScene = dynamic(() => import("./GearsScene"), { ssr: false });
export const GearboxScene = dynamic(() => import("./GearboxScene"), { ssr: false });
export const BladesScene = dynamic(() => import("./BladesScene"), { ssr: false });
export const CandlesScene = dynamic(() => import("./ProjectScenes").then((m) => m.CandlesScene), { ssr: false });
export const PcbScene = dynamic(() => import("./ProjectScenes").then((m) => m.PcbScene), { ssr: false });
export const RagScene = dynamic(() => import("./ProjectScenes").then((m) => m.RagScene), { ssr: false });
export const MonogramScene = dynamic(() => import("./ProjectScenes").then((m) => m.MonogramScene), { ssr: false });
export const HelloScene = dynamic(() => import("./ProjectScenes").then((m) => m.HelloScene), { ssr: false });

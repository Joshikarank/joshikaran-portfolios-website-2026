"use client";

import dynamic from "next/dynamic";
import { useStageWanted, useWideScreen } from "@/lib/client";

// The canvas is client-only and loaded after first paint so it never blocks text.
const Stage = dynamic(() => import("./Stage"), { ssr: false });

/**
 * Wider screens mount the canvas after first paint. Phones mount it only when a scene that
 * keeps its 3D on phones (the gears, the hello) comes near; until then three.js isn't downloaded.
 */
export default function StageLoader() {
  const wide = useWideScreen();
  const wanted = useStageWanted();
  return wide || wanted ? <Stage /> : null;
}

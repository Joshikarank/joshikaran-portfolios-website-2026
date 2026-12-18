"use client";

import dynamic from "next/dynamic";

// The canvas is client-only and loaded after first paint so it never blocks text.
const Stage = dynamic(() => import("./Stage"), { ssr: false });

export default function StageLoader() {
  return <Stage />;
}

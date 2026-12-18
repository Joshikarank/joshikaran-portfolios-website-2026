"use client";

import { Suspense, type ReactNode } from "react";
import { PerspectiveCamera, View } from "@react-three/drei";
import { Env } from "./kit";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  children: ReactNode;
  /** Camera position and field of view for this view. */
  camera?: { position: [number, number, number]; fov?: number };
};

/** The 3D part of a Slot: a drei View that renders its children through the shared canvas. */
export default function SlotView({ className, children, camera = { position: [0, 0, 6], fov: 35 } }: Props) {
  return (
    <View className={cn(className)}>
      <PerspectiveCamera
        makeDefault
        position={camera.position}
        fov={camera.fov ?? 35}
        onUpdate={(c) => c.lookAt(0, 0, 0)}
      />
      <Env />
      <Suspense fallback={null}>{children}</Suspense>
    </View>
  );
}

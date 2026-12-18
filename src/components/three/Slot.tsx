"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";

const SlotView = dynamic(() => import("./SlotView"), { ssr: false });

type Props = {
  className?: string;
  children: ReactNode;
  /** Camera position and field of view for this view. */
  camera?: { position: [number, number, number]; fov?: number };
};

/**
 * A rectangle on the page that shows a 3D scene. It stays a plain div until it
 * comes within about a screen and a half of the viewport, then loads the 3D view
 * (and with it the scene's code and model), so far-off sections cost nothing.
 */
export default function Slot({ className, children, camera }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "150% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!near) return <div ref={ref} aria-hidden className={cn(className)} />;
  return (
    <SlotView className={className} camera={camera}>
      {children}
    </SlotView>
  );
}

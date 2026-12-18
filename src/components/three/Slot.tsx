"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import { wantStage } from "@/lib/client";

const SlotView = dynamic(() => import("./SlotView"), { ssr: false });

type Props = {
  className?: string;
  children: ReactNode;
  /** Camera position and field of view for this view. */
  camera?: { position: [number, number, number]; fov?: number };
  /** 2D stand-in shown on phones, where no 3D is loaded at all. */
  fallback?: ReactNode;
  /** Keep this scene in 3D on phones too (it then brings the canvas in when it comes near). */
  phone?: boolean;
};

/**
 * A rectangle on the page that shows a 3D scene. It stays a plain div until it
 * comes within about a screen and a half of the viewport, then loads the 3D view
 * (and with it the scene's code and model), so far-off sections cost nothing.
 *
 * Phones (< 768px) get the 2D `fallback` instead. The 3D placeholder is display:none
 * there, so it never intersects the viewport and its scene and model never load.
 */
export default function Slot({ className, children, camera, fallback, phone = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (phone) wantStage();
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "150% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [phone]);

  const flat = fallback && !phone ? (
    <div aria-hidden className={cn(className, "md:hidden")}>
      {fallback}
    </div>
  ) : null;
  const desktop = phone ? className : cn(className, "hidden md:block");
  if (!near)
    return (
      <>
        {flat}
        <div ref={ref} aria-hidden className={desktop} />
      </>
    );
  return (
    <>
      {flat}
      <SlotView className={desktop} camera={camera}>
        {children}
      </SlotView>
    </>
  );
}

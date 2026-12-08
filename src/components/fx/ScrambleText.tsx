"use client";

import { useEffect, useRef, useState } from "react";

const GLYPHS = "▓▒░<>/\|=+*#%@01ΔΣΞΨΩ";

type Props = {
  text: string;
  className?: string;
  /** ms before decoding starts */
  delay?: number;
  /** total decode time in ms */
  duration?: number;
  /** re-scramble on hover */
  hover?: boolean;
};

/** Decodes text from alien glyphs into the final string, like an incoming transmission. */
export default function ScrambleText({ text, className, delay = 0, duration = 1200, hover = false }: Props) {
  const [out, setOut] = useState(text);
  const frame = useRef(0);

  const run = (d: number) => {
    cancelAnimationFrame(frame.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOut(text);
      return;
    }
    const start = performance.now() + d;
    const tick = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - start) / duration));
      const revealed = Math.floor(p * text.length);
      let s = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (i < revealed || ch === " ") s += ch;
        else s += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      setOut(s);
      if (p < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    run(delay);
    return () => cancelAnimationFrame(frame.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <span
      className={className}
      aria-label={text}
      onMouseEnter={hover ? () => run(0) : undefined}
    >
      <span aria-hidden>{out}</span>
    </span>
  );
}

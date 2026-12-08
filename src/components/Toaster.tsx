"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";

/** Fire-and-forget toast: `toast("Copied")` from anywhere on the client. */
export function toast(message: string) {
  window.dispatchEvent(new CustomEvent("toast", { detail: message }));
}

export default function Toaster() {
  const [msg, setMsg] = useState<{ id: number; text: string } | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const on = (e: Event) => {
      clearTimeout(timer);
      setMsg({ id: Date.now(), text: (e as CustomEvent<string>).detail });
      timer = setTimeout(() => setMsg(null), 2400);
    };
    window.addEventListener("toast", on);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("toast", on);
    };
  }, []);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[85] flex justify-center px-4">
      <AnimatePresence>
        {msg && (
          <motion.div
            key={msg.id}
            initial={{ y: 24, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 12, opacity: 0 }}
            className="glass-strong flex items-center gap-2 rounded-full px-4 py-2.5 text-sm shadow-xl"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Check className="h-3 w-3" />
            </span>
            {msg.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

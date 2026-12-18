"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Copy, FileText, Hash, Mail, Moon, Search, Briefcase, type LucideIcon } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/BrandIcons";
import { experiences, navLinks, profile } from "@/lib/data";
import { applyTheme } from "@/components/ThemeToggle";
import { toast } from "@/components/Toaster";
import { scrollToId } from "@/components/motion";

type Item = { id: string; label: string; hint: string; group: string; icon: LucideIcon | typeof GithubIcon; run: () => void };

/** ⌘K / Ctrl+K quick navigation. */
export default function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQ("");
    setSel(0);
  }, []);

  const items = useMemo<Item[]>(() => {
    const go = (href: string) => () => {
      close();
      const id = href.startsWith("/#") ? href.slice(2) : null;
      if (id && window.location.pathname === "/" && scrollToId(id)) return;
      router.push(href);
    };
    const ext = (href: string) => () => {
      close();
      window.open(href, "_blank", "noopener,noreferrer");
    };
    return [
      ...navLinks.map((l) => ({ id: l.id, label: l.label, hint: "Jump to section", group: "Navigate", icon: Hash, run: go(`/#${l.id}`) })),
      ...experiences.map((e) => ({ id: e.slug, label: e.company, hint: e.title, group: "Experience", icon: Briefcase, run: go(`/${e.slug}`) })),
      {
        id: "theme", label: "Toggle theme", hint: "Light / dark", group: "Actions", icon: Moon,
        run: () => {
          close();
          applyTheme(document.documentElement.classList.contains("dark") ? "light" : "dark");
        },
      },
      {
        id: "copy", label: "Copy email", hint: profile.email, group: "Actions", icon: Copy,
        run: () => {
          close();
          navigator.clipboard?.writeText(profile.email).then(() => toast("Email copied to clipboard"));
        },
      },
      { id: "mail", label: "Send email", hint: "Open mail client", group: "Actions", icon: Mail, run: ext(`mailto:${profile.email}`) },
      { id: "resume", label: "Résumé", hint: "PDF", group: "Links", icon: FileText, run: ext(profile.resume) },
      { id: "gh", label: "GitHub", hint: "@Joshikarank", group: "Links", icon: GithubIcon, run: ext(profile.github) },
      { id: "li", label: "LinkedIn", hint: "in/joshikarank", group: "Links", icon: LinkedinIcon, run: ext(profile.linkedin) },
    ];
  }, [router, close]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter((i) => `${i.label} ${i.hint} ${i.group}`.toLowerCase().includes(s));
  }, [items, q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") close();
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("palette:open", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("palette:open", onOpen);
    };
  }, [close]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 30);
  }, [open]);

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSel((s) => Math.min(filtered.length - 1, s + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSel((s) => Math.max(0, s - 1));
    } else if (e.key === "Enter") {
      filtered[sel]?.run();
    }
  };

  let lastGroup = "";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center bg-background/50 px-4 pt-[14vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            role="dialog"
            aria-label="Command palette"
            className="glass-strong w-full max-w-lg overflow-hidden rounded-2xl shadow-2xl"
            initial={{ y: -12, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -8, scale: 0.98, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={onListKey}
          >
            <div className="flex items-center gap-3 border-b border-border/60 px-4">
              <Search className="h-4 w-4 text-volt-ink" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setSel(0);
                }}
                placeholder="Search pages and actions…"
                className="h-14 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <kbd className="hud rounded border border-border px-1.5 py-0.5 text-[0.55rem] text-muted-foreground">Esc</kbd>
            </div>
            <ul data-lenis-prevent className="max-h-[50vh] overflow-y-auto p-2">
              {filtered.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted-foreground">No results found.</li>}
              {filtered.map((item, i) => {
                const header = item.group !== lastGroup ? item.group : null;
                lastGroup = item.group;
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    {header && <p className="hud px-3 pb-1 pt-3 text-[0.6rem] text-muted-foreground">{header}</p>}
                    <button
                      onMouseEnter={() => setSel(i)}
                      onClick={item.run}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                        sel === i ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 opacity-80" />
                      <span className="flex-1 font-medium">{item.label}</span>
                      <span className={`truncate text-xs ${sel === i ? "text-primary-foreground/75" : "text-muted-foreground"}`}>{item.hint}</span>
                      <ArrowRight className={`h-3.5 w-3.5 ${sel === i ? "opacity-100" : "opacity-0"}`} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

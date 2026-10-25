"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "./icon";

/* Theme engine: class-based .dark, system default, localStorage-persisted.
   Zero-flash boot script lives in layout.tsx. State is an external store so
   hydration stays clean (useSyncExternalStore pattern).                      */

type Theme = "light" | "dark";
const KEY = "slix-theme";

let current: Theme | null = null; // null until first client read
const listeners = new Set<() => void>();

function snap(): Theme | null {
  if (current === null && typeof window !== "undefined") {
    const stored = localStorage.getItem(KEY);
    current =
      stored === "light" || stored === "dark"
        ? stored
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
  }
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystem = () => {
    if (localStorage.getItem(KEY) === null) {
      current = mq.matches ? "dark" : "light";
      listeners.forEach((l) => l());
    }
  };
  mq.addEventListener("change", onSystem);
  return () => {
    listeners.delete(listener);
    mq.removeEventListener("change", onSystem);
  };
}

function set(next: Theme) {
  current = next;
  localStorage.setItem(KEY, next);
  document.documentElement.style.colorScheme = next;
  listeners.forEach((l) => l());
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, snap, () => null);
  const dark = theme === "dark";

  // Keep the document class in sync with the store (single writer).
  useEffect(() => {
    if (theme) document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <button
      type="button"
      onClick={() => set(dark ? "light" : "dark")}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={dark}
      className="relative inline-flex size-11 cursor-pointer items-center justify-center rounded-pill border border-line bg-card text-ink-soft transition-colors duration-150 hover:text-ink hover:shadow-tile"
    >
      <Sun
        className={`absolute size-[18px] transition-transform duration-200 ${dark ? "scale-0 opacity-0" : "scale-100"}`}
        aria-hidden
      />
      <Moon
        className={`absolute size-[18px] transition-transform duration-200 ${dark ? "scale-100" : "scale-0 opacity-0"}`}
        aria-hidden
      />
      {/* Pre-hydration placeholder keeps an accessible, stable target */}
      {theme === null && <span className="sr-only">Toggle theme</span>}
    </button>
  );
}

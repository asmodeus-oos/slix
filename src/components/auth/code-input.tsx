"use client";

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";

/* AuCodeInput — segmented one-time-code field: N single-char cells with
   auto-advance, backspace walk-back, arrow navigation and full paste
   distribution. Fully controlled by the parent.                          */

export function AuCodeInput({
  value,
  onChange,
  length = 6,
  numeric = true,
  disabled = false,
  invalid = false,
  label = "Verification code",
  describedBy,
  size = "lg",
}: {
  value: string;
  onChange: (v: string) => void;
  length?: number;
  numeric?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  label?: string;
  describedBy?: string;
  size?: "lg" | "sm";
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const chars = Array.from({ length }, (_, i) => value.charAt(i) ?? "");

  function sanitize(s: string): string {
    const upper = numeric ? s : s.toUpperCase();
    const filtered = numeric ? upper.replace(/\D/g, "") : upper.replace(/[^A-Z0-9]/g, "");
    return filtered.slice(0, length);
  }

  function cells(): string[] {
    return Array.from({ length }, (_, i) => value.charAt(i) ?? "");
  }

  function distributeFrom(start: number, chunk: string) {
    if (!chunk) return;
    const base = cells();
    let idx = start;
    for (const ch of chunk.split("")) {
      if (idx >= length) break;
      base[idx] = ch;
      idx += 1;
    }
    onChange(base.join(""));
    const target = Math.min(idx, length - 1);
    refs.current[target]?.focus();
    refs.current[target]?.select();
  }

  function setCell(i: number, ch: string) {
    const base = cells();
    base[i] = ch;
    onChange(base.join(""));
  }

  function handleInput(i: number, raw: string) {
    const clean = sanitize(raw);
    // Overwrite the current cell, then continue with any extra characters.
    distributeFrom(i, clean || "");
  }

  function handleKeyDown(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (chars[i]) {
        setCell(i, "");
        refs.current[i]?.focus();
      } else if (i > 0) {
        setCell(i - 1, "");
        refs.current[i - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && i > 0) {
      e.preventDefault();
      refs.current[i - 1]?.focus();
    } else if (e.key === "ArrowRight" && i < length - 1) {
      e.preventDefault();
      refs.current[i + 1]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      refs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      refs.current[length - 1]?.focus();
    }
  }

  function handlePaste(i: number, e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const text = e.clipboardData?.getData("text") ?? "";
    const clean = sanitize(text);
    if (clean) distributeFrom(i, clean);
  }

  const box = size === "lg" ? "h-14 w-11 text-xl" : "h-12 w-10 text-lg";

  return (
    <div role="group" aria-label={label} className="flex gap-2 sm:gap-2.5">
      {chars.map((ch, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={ch}
          type="text"
          inputMode={numeric ? "numeric" : "text"}
          maxLength={1}
          autoComplete={i === 0 ? "one-time-code" : "off"}
          disabled={disabled}
          aria-label={`${label} · digit ${i + 1} of ${length}`}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          onFocus={(e) => e.currentTarget.select()}
          onInput={(e) => handleInput(i, e.currentTarget.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={(e) => handlePaste(i, e)}
          onChange={() => {}}
          className={`${box} cursor-text rounded-tile-md border bg-card text-center font-mono tnum text-ink caret-accent transition-colors duration-150 focus-visible:border-accent focus-visible:outline-hidden disabled:opacity-45 ${
            invalid ? "border-danger" : "border-line"
          }`}
        />
      ))}
    </div>
  );
}

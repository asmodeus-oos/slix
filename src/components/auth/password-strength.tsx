"use client";

import { Check } from "@/components/icon";

/* AuPasswordStrength — live meter with rule checklist. aria-live, tabular
   numerals; bars are aria-hidden because the text label carries the state. */

const CHECKS: { label: string; test: (p: string) => boolean }[] = [
  { label: "8+ characters", test: (p) => p.length >= 8 },
  { label: "Upper & lowercase", test: (p) => /[A-Z]/.test(p) && /[a-z]/.test(p) },
  { label: "Number", test: (p) => /\d/.test(p) },
  { label: "Symbol", test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const LEVELS = [
  { label: "Set a password", tone: "text-ink-faint", bar: "", fill: 0 },
  { label: "Weak", tone: "text-danger", bar: "bg-danger", fill: 1 },
  { label: "Fair", tone: "text-warn", bar: "bg-warn", fill: 2 },
  { label: "Good", tone: "text-accent", bar: "bg-accent", fill: 3 },
  { label: "Strong", tone: "text-ok", bar: "bg-ok", fill: 4 },
] as const;

export function AuPasswordStrength({
  password,
  className = "",
}: {
  password: string;
  className?: string;
}) {
  const passed = CHECKS.filter((c) => c.test(password)).length;
  // Under 8 characters the password can only ever grade as Weak/empty.
  const level =
    password.length === 0 ? 0 : password.length < 8 ? 1 : Math.min(4, passed);
  const meta = LEVELS[level];

  return (
    <div className={className} aria-live="polite">
      <div aria-hidden className="flex gap-1.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-pill transition-colors duration-300 ${
              i < meta.fill && meta.bar ? meta.bar : "bg-line"
            }`}
          />
        ))}
      </div>
      <p className={`mt-1.5 text-xs font-semibold ${meta.tone}`}>
        {meta.label}
        <span className="tnum font-normal text-ink-faint"> · {level}/4 checks passed</span>
      </p>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {CHECKS.map((c) => (
          <li
            key={c.label}
            className={`flex items-center gap-1 text-2xs ${c.test(password) ? "font-medium text-ok" : "text-ink-faint"}`}
          >
            <Check className="size-3" aria-hidden />
            {c.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

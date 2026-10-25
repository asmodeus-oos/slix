/* PAGE-055 kit — small building blocks shared across /account pages:
   AcPageTitle (the one h1), AcStat, AcMeter (progress track), AcTintBadge. */

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/icon";

export function AcPageTitle({
  eyebrow,
  title,
  intro,
  action,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">{eyebrow}</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink md:text-3xl">
          {title}
        </h1>
        {intro && <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-ink-soft">{intro}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent"
        >
          {action.label}
          <ArrowRight
            className="size-4 transition-transform duration-150 ease-expo group-hover:translate-x-0.5"
            aria-hidden
          />
        </Link>
      )}
    </div>
  );
}

export function AcStat({
  label,
  value,
  hint,
  className = "",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">{label}</p>
      <p className="tnum mt-1 font-display text-2xl font-bold text-ink">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}

/* Labeled progress track — never color-only: the % is always written out. */
export function AcMeter({
  value,
  max,
  label,
  track = "bg-card",
}: {
  value: number;
  max: number;
  label: string;
  track?: string;
}) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div aria-hidden className={`h-2.5 w-full overflow-hidden rounded-pill ${track}`}>
        <div
          className="h-full rounded-pill bg-accent transition-[width] duration-400 ease-expo"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

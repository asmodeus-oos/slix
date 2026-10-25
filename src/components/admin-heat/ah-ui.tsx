/* Admin-heat shared UI atoms — dense tokens per docs/DESIGN.md §Admin:
    13px cells, 44px-ish rows, tnum everywhere counts change, one h1 per page
    (the AdminShell title). Server-component safe.                          */

import Link from "next/link";
import type { ReactNode } from "react";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus } from "@/components/icon";
import { ahPct } from "./admin-data";

/* ── KPI tile ────────────────────────────────────────────────────────────── */

export function AhKpi({
  label,
  value,
  deltaPct,
  inverse,
  hint,
}: {
  label: string;
  value: ReactNode;
  deltaPct?: number;
  /** Higher = worse (e.g. refunds, backlog) — flips the delta's good/bad tone. */
  inverse?: boolean;
  hint?: string;
}) {
  return (
    <Tile className="min-w-0 p-4">
      <p className="text-2xs font-semibold uppercase tracking-wider text-ink-faint">{label}</p>
      <p className="tnum mt-1.5 font-mono text-2xl font-bold tracking-tight text-ink">{value}</p>
      {(deltaPct !== undefined || hint) && (
        <div className="mt-2 flex min-h-5 flex-wrap items-center gap-2">
          {deltaPct !== undefined && <AhDelta pct={deltaPct} inverse={inverse} />}
          {hint && <span className="truncate text-2xs text-ink-faint">{hint}</span>}
        </div>
      )}
    </Tile>
  );
}

export function AhDelta({ pct, inverse = false }: { pct: number; inverse?: boolean }) {
  const good = inverse ? pct < 0 : pct > 0;
  const Icon = pct === 0 ? Minus : good ? TrendingUp : TrendingDown;
  return (
    <Badge tone={pct === 0 ? "neutral" : good ? "ok" : "warn"} dot={false}>
      <Icon className="size-3" aria-hidden />
      <span className="tnum">{ahPct(Math.abs(pct))}</span>
    </Badge>
  );
}

/* ── Card with header ────────────────────────────────────────────────────── */

export function AhCard({
  title,
  icon,
  note,
  children,
  className = "",
  headerExtra,
}: {
  title: string;
  icon?: ReactNode;
  note?: string;
  children: ReactNode;
  className?: string;
  headerExtra?: ReactNode;
}) {
  return (
    <section className={`rounded-tile bg-card shadow-tile ${className}`}>
      <header className="flex items-center gap-2 border-b border-line px-4 py-3">
        {icon && <span className="text-ink-faint [&_svg]:size-4">{icon}</span>}
        <h2 className="min-w-0 truncate text-sm font-bold text-ink">{title}</h2>
        {note && <span className="truncate text-2xs text-ink-faint">{note}</span>}
        {headerExtra && <div className="ms-auto shrink-0">{headerExtra}</div>}
      </header>
      <div className="p-4">{children}</div>
    </section>
  );
}

/* ── Data table scaffolding ──────────────────────────────────────────────── */

export function AhTableWrap({
  cols,
  children,
  label,
  className = "",
}: {
  cols?: ReactNode;
  children: ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <section
      aria-label={label}
      className={`overflow-x-auto rounded-tile bg-card shadow-tile ${className}`}
      tabIndex={0}
    >
      <table className="w-full min-w-max text-[13px] text-ink">
        {cols}
        {children}
      </table>
    </section>
  );
}

export function AhTh({ children, align = "start" }: { children: ReactNode; align?: "start" | "end" }) {
  return (
    <th
      scope="col"
      className={`border-b border-line px-3 py-2 text-2xs font-semibold uppercase tracking-wider text-ink-faint ${
        align === "end" ? "text-end" : "text-start"
      }`}
    >
      {children}
    </th>
  );
}

export function AhTd({
  children,
  align = "start",
  className = "",
}: {
  children: ReactNode;
  align?: "start" | "end";
  className?: string;
}) {
  return (
    <td
      className={`whitespace-nowrap border-b border-line px-3 py-2.5 align-middle ${align === "end" ? "text-end tnum" : ""} ${className}`}
    >
      {children}
    </td>
  );
}

/* ── Filter chip nav (preserves a base param set via href) ───────────────── */

export function AhFilterNav({
  current,
  options,
  ariaLabel,
}: {
  current: string;
  options: { value: string; label: string }[];
  ariaLabel: string;
}) {
  return (
    <nav aria-label={ariaLabel} className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <Link
          key={o.value}
          href={o.value === "" ? "?" : `?${o.value}`}
          aria-current={current === o.value ? "true" : undefined}
          className={`inline-flex h-9 cursor-pointer items-center rounded-pill border px-3.5 text-xs font-semibold transition-colors ${
            current === o.value
              ? "border-ink bg-ink text-canvas"
              : "border-line bg-card text-ink-soft hover:bg-card-muted hover:text-ink"
          }`}
        >
          {o.label}
        </Link>
      ))}
    </nav>
  );
}

/* ── Inline meter bar (rates, backing, thresholds) ───────────────────────── */

export function AhMeter({
  value,
  max = 100,
  color = "var(--ok)",
  height = 6,
  label,
}: {
  value: number;
  max?: number;
  color?: string;
  height?: number;
  label?: string;
}) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="w-full" role="img" aria-label={label ?? `Meter at ${Math.round(pct)}%`}>
      <div className="w-full overflow-hidden rounded-pill bg-card-muted" style={{ height }}>
        <div
          className="h-full rounded-pill transition-[width]"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

/* ── Legend chips under a chart ──────────────────────────────────────────── */

export function AhLegend({
  items,
}: {
  items: { label: string; color: string }[];
}) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-2xs text-ink-soft">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span className="size-2 rounded-pill" style={{ backgroundColor: i.color }} aria-hidden />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

import type { ReactNode } from "react";

/* ── Slix Ops dense-table kit (admin density: 13px cells, 44px rows,
   keyboard-focusable scroll region per docs/DESIGN.md §Accessibility) ── */

export const TH_C = "px-3 py-2 text-2xs font-semibold uppercase tracking-wider text-ink-soft whitespace-nowrap";
export const TD_C = "px-3 py-2.5 text-[13px] text-ink whitespace-nowrap";

export function ScrollTable({
  label,
  minWidth = "60rem",
  children,
}: {
  label: string;
  minWidth?: string;
  children: ReactNode;
}) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={label}
      className="overflow-x-auto rounded-tile border border-line bg-card shadow-tile focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
    >
      <table className="w-full text-left" style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

export function Thead({ columns }: { columns: string[] }) {
  return (
    <thead className="border-b border-line bg-card-muted">
      <tr>
        {columns.map((c, i) => (
          <th key={c + i} scope="col" className={TH_C}>
            {c}
          </th>
        ))}
      </tr>
    </thead>
  );
}

export function TRow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <tr className={`border-b border-line last:border-0 hover:bg-card-muted/60 ${className}`}>
      {children}
    </tr>
  );
}

import { Badge } from "@/components/ui/badge";

/** Shared state→tone mapping for chips (kept in one place so both themes agree). */
export function StateChip({ state, className = "" }: { state: string; className?: string }) {
  const map: Record<string, "ok" | "warn" | "danger" | "accent" | "neutral"> = {
    closed: "ok", delivered: "ok", succeeded: "ok", available: "ok", ok: "ok", healthy: "ok", active: "ok",
    half_open: "warn", "half-open": "warn", retrying: "warn", reserved: "warn", degraded: "warn", warn: "warn", quarantined: "warn", pending: "neutral",
    open: "danger", offline: "danger", failed: "danger", dead: "danger", burned: "danger", error: "danger", blocked: "danger",
  };
  return (
    <Badge tone={map[state] ?? "neutral"} className={className}>
      {state.replace(/[-_]/g, " ")}
    </Badge>
  );
}

/** Counted metric tile used on overview pages. */
export function StatTile({
  label,
  value,
  sub,
  tint = "card",
}: {
  label: string;
  value: string;
  sub?: ReactNode;
  tint?: "card" | "sand" | "sage" | "sky" | "blush" | "butter";
}) {
  return (
    <div className={`rounded-tile p-4 shadow-tile ${tint === "card" ? "bg-card" : tint === "sand" ? "bg-sand" : tint === "sage" ? "bg-sage" : tint === "sky" ? "bg-sky" : tint === "blush" ? "bg-blush" : "bg-butter"}`}>
      <p className="text-2xs font-semibold tracking-widest text-ink-soft uppercase">{label}</p>
      <p className="tnum font-display mt-1 text-2xl font-bold text-ink">{value}</p>
      {sub && <div className="mt-1 text-xs text-ink-soft">{sub}</div>}
    </div>
  );
}

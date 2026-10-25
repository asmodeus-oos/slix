import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";

/* ── KVIST Backoffice Dense Table Kit (13px text, 44px rows, organic 28px card) ── */

export const TH_C = "px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft whitespace-nowrap";
export const TD_C = "px-4 py-3 text-[13px] text-ink whitespace-nowrap";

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
      className="overflow-x-auto rounded-[28px] border border-line/70 bg-card shadow-tile focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
    >
      <table className="w-full text-left" style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

export function Thead({ columns }: { columns: string[] }) {
  return (
    <thead className="border-b border-line bg-canvas/50">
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
    <tr className={`border-b border-line/60 last:border-0 transition-colors hover:bg-canvas/50 ${className}`}>
      {children}
    </tr>
  );
}

/** Shared state→tone mapping for chips */
export function StateChip({ state, className = "" }: { state: string; className?: string }) {
  const map: Record<string, "ok" | "warn" | "danger" | "accent" | "neutral"> = {
    closed: "ok",
    delivered: "ok",
    succeeded: "ok",
    available: "ok",
    ok: "ok",
    healthy: "ok",
    active: "ok",
    half_open: "warn",
    "half-open": "warn",
    retrying: "warn",
    reserved: "warn",
    degraded: "warn",
    warn: "warn",
    quarantined: "warn",
    pending: "neutral",
    open: "danger",
    failed: "danger",
    dead: "danger",
    expired: "danger",
    burned: "danger",
    disabled: "danger",
    error: "danger",
    danger: "danger",
  };
  const tone = map[state] ?? "neutral";
  return (
    <Badge tone={tone} className={`font-mono text-[11px] uppercase tracking-wider ${className}`}>
      {state}
    </Badge>
  );
}

/** StatTile for admin KPIs with KVIST Scandinavian pastel tappings */
export function StatTile({
  label,
  value,
  sub,
  tint = "card",
  tone: _tone,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  tint?: "card" | "blush" | "butter" | "sage" | "lavender" | "sky";
  tone?: "ok" | "warn" | "danger" | "neutral";
}) {
  const tintClass = {
    card: "bg-card border-line/70",
    blush: "bg-[#FBE8E5] dark:bg-[#2C1816] border-[#F2C5BD]/60",
    butter: "bg-[#FEF5D9] dark:bg-[#2C2410] border-[#FBE599]/60",
    sage: "bg-[#E6F3E6] dark:bg-[#152718] border-[#B9E0BA]/60",
    lavender: "bg-[#EFE8FB] dark:bg-[#231A33] border-[#D1BEF3]/60",
    sky: "bg-[#E3EFFB] dark:bg-[#142334] border-[#B2D3F5]/60",
  }[tint] ?? "bg-card border-line/70";

  return (
    <div className={`rounded-[24px] border p-5 shadow-tile transition-all duration-300 hover:shadow-lift ${tintClass}`}>
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">{label}</p>
      <p className="font-display text-2xl font-bold tracking-tight text-ink mt-2">{value}</p>
      {sub && <p className="text-[12px] text-ink-soft mt-1">{sub}</p>}
    </div>
  );
}

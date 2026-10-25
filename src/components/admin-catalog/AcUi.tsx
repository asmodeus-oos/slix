import type { ReactNode } from "react";

/* AcUi — small shared server pieces for the catalog console
   (PAGE-090…101): KPI tile, margin chip, and the dense admin table
   frame (13 px cells, 44 px-ish rows, keyboard-scrollable region).   */

export function AcKpiTile({
  label,
  value,
  meta,
  tone = "card",
}: {
  label: string;
  value: string;
  meta?: ReactNode;
  tone?: "sand" | "sage" | "sky" | "blush" | "butter" | "card";
}) {
  const tints: Record<string, string> = {
    sand: "bg-sand",
    sage: "bg-sage",
    sky: "bg-sky",
    blush: "bg-blush",
    butter: "bg-butter",
    card: "bg-card",
  };
  return (
    <div className={`rounded-tile shadow-tile p-5 ${tints[tone]}`}>
      <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">{label}</p>
      <p className="tnum mt-1.5 font-display text-2xl font-bold text-ink">{value}</p>
      {meta && <div className="mt-1 text-xs text-ink-soft">{meta}</div>}
    </div>
  );
}

export function AcMarginChip({ marginPct, className = "" }: { marginPct: number; className?: string }) {
  const tone = marginPct >= 12 ? "ok" : marginPct >= 8 ? "warn" : "danger";
  const tones = { ok: "bg-ok-soft text-ok", warn: "bg-warn-soft text-warn", danger: "bg-danger-soft text-danger" };
  const pct = marginPct.toFixed(1).replace(/\.0$/, "");
  return (
    <span
      className={`tnum inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-semibold ${tones[tone]} ${className}`}
    >
      <span aria-hidden className="size-1.5 rounded-pill bg-current opacity-80" />
      {pct}% margin
    </span>
  );
}

export function AcDenseTable({
  label,
  minWidth,
  head,
  children,
  className = "",
}: {
  label: string;
  minWidth: string;
  head: string[];
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={label}
      className={`overflow-x-auto rounded-tile-md border border-line bg-card ${className}`}
    >
      <table className="w-full border-collapse text-[13px]" style={{ minWidth }}>
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr className="border-b border-line bg-card-muted text-start text-2xs font-semibold tracking-wider text-ink-faint uppercase">
            {head.map((h, i) => (
              <th key={h + i} scope="col" className="px-4 py-2.5 text-start font-semibold whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="tnum divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

export function AcBitButton({
  on,
  onClick,
  children,
  tone = "accent",
}: {
  on: boolean;
  onClick?: () => void;
  children: ReactNode;
  tone?: "accent" | "warn" | "danger";
}) {
  const toneCls =
    tone === "danger"
      ? "bg-danger-soft text-danger"
      : tone === "warn"
        ? "bg-warn-soft text-warn"
        : "bg-accent-soft text-accent";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`cursor-pointer rounded-pill px-3 py-1.5 text-xs font-semibold transition-colors hover:brightness-95 ${on ? toneCls : "bg-card-muted text-ink-soft"}`}    >
      {children}
    </button>
  );
}

/* local StatusPill mappings for console states (delivered/failed/
   restocking come from ui/status-pill; these are catalog-specific)      */
const pillTones = {
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
  accent: "bg-accent-soft text-accent",
  neutral: "bg-card-muted text-ink-soft",
} as const;

export type AcPillTone = keyof typeof pillTones;

export function AcPill({ tone, children }: { tone: AcPillTone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-semibold ${pillTones[tone]}`}>
      <span aria-hidden className="size-1.5 rounded-pill bg-current opacity-80" />
      {children}
    </span>
  );
}



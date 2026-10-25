/* Admin-heat chart primitives — plain SVG with token-only colors
   (currentColor / var(--accent)…), never raw hex. Server-component safe. */

import type { ReactNode } from "react";

type Color = string; // e.g. "var(--accent)" — presentation attrs accept var()

export interface AhSeries {
  values: number[];
  color: Color;
  label: string;
}

/* ── Vertical bars: grouped or stacked ────────────────────────────────────── */

export function AhBars({
  series,
  height = 128,
  stacked = false,
  className = "",
}: {
  series: AhSeries[];
  height?: number;
  stacked?: boolean;
  className?: string;
}) {
  const cols = series[0]?.values.length ?? 0;
  const flat = stacked ? series.map((s) => s.values) : null;
  const max = Math.max(
    1,
    ...(flat ? flat[0].map((_, i) => series.reduce((a, s) => a + s.values[i], 0)) : series.flatMap((s) => s.values))
  );
  const H = height;
  const colW = 100 / cols;
  const barW = (colW * 0.74) / (stacked ? 1 : series.length);

  return (
    <svg
      viewBox={`0 0 100 ${H}`}
      preserveAspectRatio="none"
      className={className}
      role="img"
      aria-label="Bar chart"
    >
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1="0" x2="100" y1={H - g * (H - 4)} y2={H - g * (H - 4)} stroke="var(--line)" strokeWidth="0.6" />
      ))}
      <line x1="0" x2="100" y1={H - 2} y2={H - 2} stroke="var(--line)" strokeWidth="1" />
      {series[0].values.map((_, i) => {
        const x = i * colW + (colW - barW * (stacked ? 1 : series.length)) / 2;
        if (stacked) {
          let cum = 0;
          return (
            <g key={i}>
              {series.map((s, si) => {
                const v = s.values[i];
                const h = (v / max) * (H - 6);
                const y = (cum / max) * (H - 6);
                cum += v;
                return (
                  <rect
                    key={si}
                    x={x}
                    y={H - 2 - y - h}
                    width={barW}
                    height={Math.max(h, 0.8)}
                    fill={s.color}
                    rx="0.8"
                  />
                );
              })}
            </g>
          );
        }
        return (
          <g key={i}>
            {series.map((s, si) => {
              const h = (s.values[i] / max) * (H - 6);
              return (
                <rect key={si} x={x + si * barW} y={H - 2 - h} width={barW} height={Math.max(h, 0.8)} fill={s.color} rx="0.8" />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

/* ── Multi-series line chart ─────────────────────────────────────────────── */

export function AhLines({
  series,
  height = 132,
  area = true,
  className = "",
}: {
  series: AhSeries[];
  height?: number;
  area?: boolean;
  className?: string;
}) {
  const n = series[0]?.values.length ?? 0;
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const H = height;
  const pt = (i: number, v: number) => `${(i / Math.max(1, n - 1)) * 100},${H - 2 - (v / max) * (H - 8)}`;
  return (
    <div className={className}>
      <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" className="block h-full w-full" role="img" aria-label="Line chart">
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1="0" x2="100" y1={H - g * (H - 8)} y2={H - g * (H - 8)} stroke="var(--line)" strokeWidth="0.6" />
        ))}
        <line x1="0" x2="100" y1={H - 2} y2={H - 2} stroke="var(--line)" strokeWidth="1" />
        {series.map((s, si) => {
          const pts = s.values.map((v, i) => pt(i, v)).join(" ");
          return (
            <g key={si}>
              {area && (
                <polygon points={pts + ` 100,${H - 2} 0,${H - 2}`} fill={s.color} fillOpacity="0.12" stroke="none" />
              )}
              <polyline points={pts} fill="none" stroke={s.color} strokeWidth="1.4" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ── Donut (share of total) ──────────────────────────────────────────────── */

export function AhDonut({
  segs,
  size = 120,
  children,
}: {
  segs: { value: number; color: Color; label: string }[];
  size?: number;
  children?: ReactNode;
}) {
  const total = segs.reduce((a, s) => a + s.value, 0) || 1;
  const R = 15.5;
  const C = 2 * Math.PI * R;
  const props = segs.map((s) => s.value / total);
  const offs = props.map((_, i) => -props.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 40 40" className="size-full -rotate-90" role="img" aria-label="Distribution chart">
        <circle cx="20" cy="20" r={R} fill="none" stroke="var(--card-muted)" strokeWidth="6" />
        {segs.map((s, i) => {
          const len = props[i] * C;
          const off = offs[i];
          return (
            <circle
              key={i}
              cx="20"
              cy="20"
              r={R}
              fill="none"
              stroke={s.color}
              strokeWidth="6"
              strokeDasharray={`${len} ${C - len}`}
              strokeDashoffset={off}
              strokeLinecap="butt"
            />
          );
        })}
      </svg>
      {children != null && (
        <div className="absolute inset-0 flex items-center justify-center text-center">{children}</div>
      )}
    </div>
  );
}

/* ── Scatter (anomaly detection) ─────────────────────────────────────────── */

const scatterTones: Record<string, { fill: Color; op: number }> = {
  danger: { fill: "var(--danger)", op: 0.9 },
  warn: { fill: "var(--warn)", op: 0.9 },
  ok: { fill: "var(--ok)", op: 0.75 },
};

export function AhScatter({
  pts,
  height = 170,
  className = "",
}: {
  pts: ({ x: number; y: number; r?: number; tone?: "danger" | "warn" | "ok" } | null)[];
  height?: number;
  className?: string;
}) {
  const H = height;
  const map = (x: number, y: number) => ({
    cx: 4 + x * 92,
    cy: H - 4 - y * (H - 10),
  });
  return (
    <div className={className}>
      <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" className="block h-full w-full" role="img" aria-label="Scatter plot">
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1="0" x2="100" y1={H - 4 - g * (H - 10)} y2={H - 4 - g * (H - 10)} stroke="var(--line)" strokeWidth="0.6" />
        ))}
        <line x1="0" x2="100" y1={H - 4} y2={H - 4} stroke="var(--line)" strokeWidth="1" />
        {pts.map((p, i) => {
          if (!p) return null;
          const t = scatterTones[p.tone ?? "ok"];
          const { cx, cy } = map(p.x, p.y);
          return (
            <circle key={i} cx={cx} cy={cy} r={p.r ?? 2.6} fill={t.fill} fillOpacity={t.op} stroke="none" />
          );
        })}
      </svg>
    </div>
  );
}

/* ── Simple sprint: single-series sparkline ──────────────────────────────── */

export function AhSpark({
  points,
  color = "var(--accent)",
  height = 40,
  className = "",
}: {
  points: number[];
  color?: Color;
  height?: number;
  className?: string;
}) {
  const n = points.length;
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const span = Math.max(max - min, 0.0001);
  const pts = points
    .map((v, i) => `${(i / Math.max(1, n - 1)) * 100},${height - 3 - ((v - min) / span) * (height - 6)}`)
    .join(" ");
  return (
    <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className={className} aria-hidden>
      <polygon points={pts + ` 100,${height} 0,${height}`} fill={color} fillOpacity="0.1" />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

/* ── Heat cell for heatmap tables ────────────────────────────────────────── */

export function AhHeatCell({ value, label }: { value: number; label: string }) {
  const op = 0.12 + 0.88 * Math.min(1, Math.max(0, value / 100));
  return (
    <td className="tnum border-b border-line px-2 py-0 text-end text-xs text-ink-soft" style={{ minWidth: "4.5rem" }}>
      <div className="flex items-center justify-end gap-1.5">
        <span className="w-7 shrink-0">{label}</span>
        <span className="h-4 w-8 rounded-sm" style={{ backgroundColor: "var(--accent)", opacity: op }} aria-hidden />
      </div>
    </td>
  );
}

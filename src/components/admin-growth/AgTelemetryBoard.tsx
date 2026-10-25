"use client";

import { Activity, AlertTriangle, Check, Cloud, Database, Zap } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import type { CSSProperties } from "react";
import type { QueueRow, TelemetryStat } from "./ag-demo";
import { INCIDENTS, QUEUES, TELEMETRY_STATS, heartbeatState, timeAgo } from "./ag-demo";

/* PAGE-152 — DevOps telemetry board.
   60-point sparklines come from seeded sine series (ag-demo), identical on
   server and client. Heartbeat pills classify queue workers.              */

const TONE_TEXT: Record<TelemetryStat["tone"], string> = {
  ok: "text-ok",
  warn: "text-warn",
  danger: "text-danger",
  accent: "text-accent",
};

const HEARTBEAT: Record<"ok" | "warn" | "danger", { tone: "ok" | "warn" | "danger"; label: string }> = {
  ok: { tone: "ok", label: "fresh" },
  warn: { tone: "warn", label: "lagging" },
  danger: { tone: "danger", label: "stopped" },
};

function Sparkline({ points, className = "" }: { points: number[]; className?: string }) {
  const w = 220;
  const h = 44;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const step = w / (points.length - 1);
  const d = points
    .map((p, i) => {
      const x = i * step;
      const y = h - 2 - ((p - min) / span) * (h - 4);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden focusable="false">
      <path d={`${d} L${w},${h} L0,${h} Z`} className="fill-current opacity-10" />
      <path d={d} className="stroke-current" fill="none" strokeWidth={1.5} strokeLinecap="round" />
    </svg>
  );
}

export function AgTelemetryBoard() {
  return (
    <div className="flex flex-col gap-4">
      {/* ── stat tiles with sparklines ── */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {TELEMETRY_STATS.map((s, i) => (
          <Tile
            key={s.id}
            tint={i === 2 ? "butter" : "card"}
            className={`flex flex-col gap-2 border border-line p-4 ${s.id === "bullmq" ? "bento-in" : ""}`}
            style={{ "--i": i } as CSSProperties}
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-2xs font-semibold uppercase tracking-widest text-ink-faint">{s.label}</h2>
              {s.id === "pg" && <Database className={`size-3.5 ${TONE_TEXT[s.tone]}`} aria-hidden />}
              {s.id === "redis" && <Cloud className={`size-3.5 ${TONE_TEXT[s.tone]}`} aria-hidden />}
              {s.id === "bullmq" && <Activity className={`size-3.5 ${TONE_TEXT[s.tone]}`} aria-hidden />}
              {s.id === "p99" && <Zap className={`size-3.5 ${TONE_TEXT[s.tone]}`} aria-hidden />}
            </div>
            <p className={`tnum font-mono text-base font-bold ${TONE_TEXT[s.tone]}`}>{s.value}</p>
            <Sparkline points={s.series} className={`h-10 w-full ${TONE_TEXT[s.tone]}`} />
            <p className="text-2xs text-ink-soft">{s.sub}</p>
          </Tile>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {/* ── queue table ── */}
        <Tile tint="card" className="overflow-hidden border border-line">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
            <h2 className="font-display text-base font-bold text-ink">BullMQ queues</h2>
            <span className="tnum text-2xs text-ink-soft">{QUEUES.length} queues · workers pulsing below</span>
          </div>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Queue backlog table">
            <table className="w-full min-w-[600px] text-[13px]">
              <caption className="sr-only">Queue backlog, in-flight jobs, workers and heartbeat state</caption>
              <thead>
                <tr className="text-start text-2xs uppercase tracking-widest text-ink-faint">
                  <th scope="col" className="px-4 py-2 text-start font-semibold">Queue</th>
                  <th scope="col" className="px-3 py-2 text-end font-semibold">Backlog</th>
                  <th scope="col" className="px-3 py-2 text-end font-semibold">In-flight</th>
                  <th scope="col" className="px-3 py-2 text-end font-semibold">Workers</th>
                  <th scope="col" className="px-3 py-2 text-end font-semibold">Lag</th>
                  <th scope="col" className="px-3 py-2 text-center font-semibold">Heartbeat</th>
                </tr>
              </thead>
              <tbody>
                {QUEUES.map((q: QueueRow) => {
                  const hb = heartbeatState(q);
                  const pill = HEARTBEAT[hb];
                  return (
                    <tr
                      key={q.name}
                      className={`h-11 border-b border-line/60 last:border-0 ${hb === "danger" ? "bg-danger-soft/40" : "hover:bg-card-muted/60"}`}
                    >
                      <th scope="row" className="px-4 py-2 text-start font-semibold text-ink">
                        <code className="tnum font-mono text-xs">{q.name}</code>
                      </th>
                      <td className="tnum px-3 py-2 text-end font-semibold text-ink">{q.backlog.toLocaleString("en-US")}</td>
                      <td className="tnum px-3 py-2 text-end text-ink-soft">{q.inFlight}</td>
                      <td className="tnum px-3 py-2 text-end text-ink-soft">{q.workers}</td>
                      <td className="tnum px-3 py-2 text-end text-ink-soft">{q.lagSec}s</td>
                      <td className="px-3 py-2">
                        <div className="flex justify-center">
                          <Badge tone={pill.tone}>{pill.label}</Badge>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="border-t border-line px-4 py-2 text-2xs text-ink-faint">
            Heartbeat window 30 s · lag = oldest unacked job age · stale worker schedules a drain-and-restart at the next
            deploy window.
          </p>
        </Tile>

        {/* ── side: incident log + pool detail ── */}
        <div className="flex flex-col gap-4">
          <Tile tint="card" className="border border-line p-5">
            <h2 className="font-display text-base font-bold text-ink">PostgreSQL pool detail</h2>
            <div className="mt-3 flex flex-col gap-2 text-[13px]">
              {[
                ["Primary (writer)", "12 in-use / 8 idle", "0 waiting · 0 stale checkouts"],
                ["Replica 1 (reads)", "14 in-use / 9 idle", "cache-hit 98.4%"],
                ["Replica 2 (reads)", "8 in-use / 5 idle", "replay lag 240 ms"],
                ["Vendor RPC pool", "— (sandbox)", "failover walk armed"],
              ].map(([k, v, note]) => (
                <div key={k} className="flex h-9 items-center gap-2 rounded-tile-md bg-card-muted px-3">
                  <span className="font-semibold text-ink">{k}</span>
                  <span className="tnum ms-auto font-mono text-2xs text-ink-soft">{v}</span>
                  <span className="hidden text-2xs text-ink-faint lg:inline">{note}</span>
                </div>
              ))}
            </div>
          </Tile>

          <Tile tint="card" className="border border-line p-5">
            <h2 className="font-display text-base font-bold text-ink">Incident log</h2>
            <ul className="mt-3 flex flex-col gap-2" aria-label="Incident log">
              {INCIDENTS.map((i) => (
                <li key={i.id} className="rounded-tile-md bg-card-muted px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className="tnum text-2xs font-semibold text-ink-soft">{i.at}</span>
                    <Badge tone={i.state === "resolved" ? "ok" : i.severity === "danger" ? "danger" : "warn"}>
                      {i.state === "resolved" ? (
                        <Check className="size-3" aria-hidden />
                      ) : (
                        <AlertTriangle className="size-3" aria-hidden />
                      )}
                      {i.state}
                    </Badge>
                    <span className="tnum ms-auto text-2xs text-ink-faint">{timeAgo(i.minutesAgo)}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink">{i.issue}</p>
                </li>
              ))}
            </ul>
          </Tile>
        </div>
      </div>
    </div>
  );
}

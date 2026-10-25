"use client";

/* audit-filters.tsx — actor/event/search filters over the append-only audit feed. */

import { useMemo, useState } from "react";
import { ScrollTable, Thead, TRow, TD_C } from "@/components/admin-ops/dense-table";
import { fmtDateTime } from "@/components/admin-ops/format";
import type { VaultAuditRow } from "@/components/admin-ops/admin-data";

function eventChipTone(event: string): "ok" | "warn" | "danger" | "accent" | "neutral" {
  if (event.includes("delivered") || event.includes("commit") || event.includes("verified") || event.includes("reserved")) return "ok";
  if (event.includes("rollback") || event.includes("manual.open")) return "warn";
  if (event.includes("destroy")) return "danger";
  if (event.includes("reveal")) return "accent";
  return "neutral";
}

export function VaultAuditFilters({ rows }: { rows: VaultAuditRow[] }) {
  const actors = useMemo(() => ["all", ...Array.from(new Set(rows.map((r) => r.actor)))], [rows]);
  const events = useMemo(() => ["all", ...Array.from(new Set(rows.map((r) => r.event)))], [rows]);
  const [actor, setActor] = useState("all");
  const [event, setEvent] = useState("all");
  const [query, setQuery] = useState("");

  const filtered = rows.filter((r) => {
    if (actor !== "all" && r.actor !== actor) return false;
    if (event !== "all" && r.event !== event) return false;
    if (query) {
      const hay = `${r.subject} ${r.summary} ${r.batch ?? ""} ${r.orderNumber ?? ""} ${r.id}`.toLowerCase();
      if (!hay.includes(query.toLowerCase())) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 rounded-tile bg-card p-4 shadow-tile">
        <label className="flex flex-col gap-1">
          <span className="text-2xs font-semibold uppercase tracking-wider text-ink-soft">Actor</span>
          <select
            value={actor}
            onChange={(e) => setActor(e.target.value)}
            className="h-9 rounded-tile-md border border-line bg-card px-3 text-[13px] text-ink focus-visible:border-accent focus-visible:outline-hidden"
          >
            {actors.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-2xs font-semibold uppercase tracking-wider text-ink-soft">Event</span>
          <select
            value={event}
            onChange={(e) => setEvent(e.target.value)}
            className="h-9 rounded-tile-md border border-line bg-card px-3 text-[13px] text-ink focus-visible:border-accent focus-visible:outline-hidden"
          >
            {events.map((ev) => (
              <option key={ev} value={ev}>{ev}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-1 flex-col gap-1">
          <span className="text-2xs font-semibold uppercase tracking-wider text-ink-soft">Search</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="subject, batch, order number, summary…"
            className="h-9 w-full rounded-tile-md border border-line bg-card px-3 text-[13px] text-ink placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-hidden"
          />
        </label>
        <p className="tnum pb-1 text-2xs text-ink-faint">{filtered.length}/{rows.length} events</p>
      </div>

      <ScrollTable label="Vault audit chain">
        <Thead columns={["ID", "When (UTC)", "Actor", "Event", "Subject", "Batch", "Blind-index preview", "Order", "Key", "Summary"]} />
        <tbody>
          {filtered.map((r) => (
            <TRow key={r.id}>
              <td className={`${TD_C} tnum text-ink-faint`}>{r.id.toLocaleString("en-US")}</td>
              <td className={`${TD_C} tnum font-mono text-2xs text-ink-soft`}>{fmtDateTime(r.at)}</td>
              <td className={`${TD_C} font-mono text-[13px]`}>{r.actor}</td>
              <td className={TD_C}>{r.event}</td>
              <td className={TD_C}>{r.subject}</td>
              <td className={`${TD_C} tnum`}>{r.batch ?? "—"}</td>
              <td className={`${TD_C} tnum font-mono text-2xs ${eventChipTone(r.event) === "danger" ? "text-danger" : "text-ink-soft"}`}>
                {r.hmacShort ?? "—"}
              </td>
              <td className={`${TD_C} tnum text-ink-soft`}>{r.orderNumber ?? "—"}</td>
              <td className={`${TD_C} tnum text-ink-faint`}>{r.keyVersion}</td>
              <td className={`${TD_C} max-w-[26rem] truncate`} title={r.summary}>{r.summary}</td>
            </TRow>
          ))}
          {filtered.length === 0 && (
            <tr>
              <td className={`${TD_C} text-center text-ink-faint`} colSpan={10}>
                No audit events match the current filters.
              </td>
            </tr>
          )}
        </tbody>
      </ScrollTable>
    </div>
  );
}

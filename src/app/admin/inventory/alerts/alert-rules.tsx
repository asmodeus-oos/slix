"use client";

/* alert-rules.tsx — enable toggles + per-rule test-fire with local state (demo). */

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollTable, Thead, TRow, TD_C } from "@/components/admin-ops/dense-table";
import { fmtDateTime } from "@/components/admin-ops/format";
import type { AlertRule } from "@/components/admin-ops/admin-data";

type RowExtras = { enabled: boolean; firing: "idle" | "ok" };

export function AlertRulesTable({ rows }: { rows: AlertRule[] }) {
  const [extras, setExtras] = useState<Record<string, RowExtras>>(
    Object.fromEntries(rows.map((r) => [r.id, { enabled: r.enabled, firing: "idle" }]))
  );
  const patch = (id: string, p: Partial<RowExtras>) =>
    setExtras((prev) => ({ ...prev, [id]: { ...prev[id], ...p } }));

  return (
    <ScrollTable label="Stock alert rules" minWidth="70rem">
      <Thead columns={["Rule", "SKU", "Min available", "Current", "Fire state", "Severity", "Channel", "Last triggered", "24 h", "On/off", "Test-fire"]} />
      <tbody>
        {rows.map((r) => {
          const ex = extras[r.id] ?? { enabled: r.enabled, firing: "idle" as const };
          const breach = r.current < r.minAvailable;
          const sevTone = r.severity === "danger" ? "danger" : r.severity === "warn" ? "warn" : "neutral";
          return (
            <TRow key={r.id} className={!ex.enabled ? "opacity-60" : ""}>
              <td className={`${TD_C} font-mono font-semibold`}>{r.id}</td>
              <td className={TD_C}>{r.label}</td>
              <td className={`${TD_C} tnum text-ink-soft`}>{r.minAvailable.toLocaleString("en-US")}</td>
              <td className={`${TD_C} tnum font-semibold ${breach ? "text-danger" : "text-ok"}`}>
                {r.current.toLocaleString("en-US")}
              </td>
              <td className={TD_C}>
                {breach ? <Badge tone="danger">breached</Badge> : <Badge tone="ok">nominal</Badge>}
              </td>
              <td className={TD_C}><Badge tone={sevTone}>{r.severity}</Badge></td>
              <td className={`${TD_C} text-ink-soft`}>{r.channel}</td>
              <td className={`${TD_C} tnum font-mono text-2xs text-ink-soft`}>
                {r.lastTriggered ? fmtDateTime(r.lastTriggered) : "never"}
              </td>
              <td className={`${TD_C} tnum`}>{r.touches24h}</td>
              <td className={TD_C}>
                <button
                  type="button"
                  role="switch"
                  aria-checked={ex.enabled}
                  aria-label={`${r.id} enabled`}
                  onClick={() => patch(r.id, { enabled: !ex.enabled })}
                  className={`relative h-5 w-9 shrink-0 cursor-pointer rounded-pill transition-colors duration-150 ease-expo ${ex.enabled ? "bg-ok" : "bg-card-muted border border-line"}`}
                >
                  <span
                    aria-hidden
                    className={`absolute top-0.5 size-4 rounded-pill bg-card shadow-sm transition-all duration-150 ease-expo ${ex.enabled ? "left-[1.15rem]" : "left-0.5"}`}
                  />
                </button>
              </td>
              <td className={TD_C}>
                {ex.firing === "idle" ? (
                  <Button size="sm" variant="secondary" onClick={() => patch(r.id, { firing: "ok" })}>
                    Test-fire
                  </Button>
                ) : (
                  <Badge tone="ok">200 · delivered</Badge>
                )}
              </td>
            </TRow>
          );
        })}
      </tbody>
    </ScrollTable>
  );
}

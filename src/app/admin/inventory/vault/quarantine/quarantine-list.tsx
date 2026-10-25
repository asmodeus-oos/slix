"use client";

/* quarantine-list.tsx — release/destroy controls with per-row confirm state (demo). */

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollTable, Thead, TRow, TD_C } from "@/components/admin-ops/dense-table";
import { fmtDateTime, money } from "@/components/admin-ops/format";
import { QUARANTINE_REASONS, type QuarantineRow } from "@/components/admin-ops/admin-data";

function reasonTone(reason: QuarantineRow["reason"]): "ok" | "warn" | "danger" | "accent" | "neutral" {
  switch (reason) {
    case "supplier_recall": return "warn";
    case "fraud_chargeback": return "danger";
    case "duplicate_serial": return "neutral";
    case "checksum_fail": return "warn";
    case "test_code": return "neutral";
  }
}

type Action = null | "release-pending" | "destroy-pending" | "released" | "destroyed";

export function QuarantineList({ rows }: { rows: QuarantineRow[] }) {
  const [actions, setActions] = useState<Record<string, Action>>({});
  const set = (id: string, a: Action) => setActions((prev) => ({ ...prev, [id]: a }));

  return (
    <ScrollTable label="Quarantined codes" minWidth="78rem">
      <Thead columns={["VC ID", "SKU · Region", "Blind-index preview", "Reason", "Batch", "Imported", "Age", "Hold days left", "Value", "Action", "Audit note"]} />
      <tbody>
        {rows.map((r) => {
          const a = actions[r.id] ?? null;
          return (
            <TRow key={r.id} className={a === "destroyed" ? "opacity-55" : ""}>
              <td className={`${TD_C} font-mono font-semibold`}>{r.id}</td>
              <td className={TD_C}>
                {r.sku} <span className="text-ink-soft">· {r.region}</span>
              </td>
              <td className={`${TD_C} tnum font-mono text-2xs`}>{r.hmacShort}</td>
              <td className={TD_C}>
                <Badge tone={reasonTone(r.reason)}>{QUARANTINE_REASONS[r.reason]}</Badge>
              </td>
              <td className={`${TD_C} tnum`}>{r.batch}</td>
              <td className={`${TD_C} tnum font-mono text-2xs text-ink-soft`}>{fmtDateTime(r.importedAt)}</td>
              <td className={`${TD_C} tnum text-ink-soft`}>{r.ageMins.toLocaleString("en-US")} min</td>
              <td className={`${TD_C} tnum`}>{r.daysToExpiry === null ? "—" : `${r.daysToExpiry} d`}</td>
              <td className={`${TD_C} tnum`}>{money(r.amountCents ?? 0)}</td>
              <td className={TD_C}>
                {a === null && (
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="secondary" onClick={() => set(r.id, "release-pending")}>
                      Release
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => set(r.id, "destroy-pending")}>
                      Destroy
                    </Button>
                  </div>
                )}
                {(a === "release-pending" || a === "destroy-pending") && (
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant={a === "destroy-pending" ? "danger" : "primary"}
                      onClick={() => set(r.id, a === "destroy-pending" ? "destroyed" : "released")}
                    >
                      Confirm {a === "destroy-pending" ? "burn" : "release"}
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => set(r.id, null)}>
                      Cancel
                    </Button>
                  </div>
                )}
                {a === "released" && <Badge tone="ok">released · quarantine.release logged</Badge>}
                {a === "destroyed" && <Badge tone="danger">burned · quarantine.destroy logged</Badge>}
              </td>
              <td className={`${TD_C} max-w-[22rem] truncate text-ink-soft`} title={r.note ?? undefined}>
                {r.note ?? "—"}
              </td>
            </TRow>
          );
        })}
      </tbody>
    </ScrollTable>
  );
}

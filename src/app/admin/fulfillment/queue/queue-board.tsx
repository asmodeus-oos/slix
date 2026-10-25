"use client";

/* queue-board.tsx — state-filtered job table (demo, client-side). */

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ScrollTable, Thead, TRow, TD_C, StateChip } from "@/components/admin-ops/dense-table";
import { fmtDateTime } from "@/components/admin-ops/format";
import type { QueueJob } from "@/components/admin-ops/admin-data";

const STATES = ["all", "queued", "running", "retrying", "needs_manual", "dead", "succeeded"] as const;
type StateFilter = (typeof STATES)[number];

export function QueueBoard({ jobs }: { jobs: QueueJob[] }) {
  const [state, setState] = useState<StateFilter>("all");
  const counts = Object.fromEntries(
    STATES.map((s) => [s, s === "all" ? jobs.length : jobs.filter((j) => j.state === s).length])
  );

  const filtered = jobs.filter((j) => state === "all" || j.state === state);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {STATES.map((s) => (
          <button key={s} type="button" onClick={() => setState(s)} className="cursor-pointer">
            <Badge tone={state === s ? "accent" : "neutral"} className="tnum">
              {s === "all" ? "all" : s.replace(/_/g, " ")} {counts[s]}
            </Badge>
          </button>
        ))}
      </div>

      <ScrollTable label="Fulfillment jobs" minWidth="80rem">
        <Thead columns={["Job", "Order", "Item", "SKU", "Supplier", "State", "Attempt", "Lease", "Error class", "Waited / held", "Updated"]} />
        <tbody>
          {filtered.map((j) => (
            <TRow key={j.id}>
              <td className={`${TD_C} font-mono font-semibold`}>{j.id}</td>
              <td className={TD_C}>
                <Link href={`/admin/orders/${j.orderNumber}`} className="tnum font-mono text-2xs text-accent underline-offset-2 hover:underline">
                  {j.orderNumber}
                </Link>
              </td>
              <td className={`${TD_C} tnum font-mono text-2xs text-ink-soft`}>{j.itemNumber}</td>
              <td className={`${TD_C} font-semibold`}>{j.sku}</td>
              <td className={`${TD_C} text-ink-soft`}>{j.supplier}</td>
              <td className={TD_C}><StateChip state={j.state} /></td>
              <td className={`${TD_C} tnum`}>{j.attempt}/5</td>
              <td className={`${TD_C} tnum text-ink-soft`}>{j.leaseSecs === null ? "—" : `${j.leaseSecs} s left`}</td>
              <td className={`${TD_C} font-mono text-2xs ${j.errorClass ? "text-warn" : "text-ink-faint"}`}>{j.errorClass ?? "—"}</td>
              <td className={`${TD_C} tnum text-ink-soft`}>{j.waited}</td>
              <td className={`${TD_C} tnum font-mono text-2xs text-ink-faint`}>{fmtDateTime(j.updatedAt)}</td>
            </TRow>
          ))}
        </tbody>
      </ScrollTable>

      <p className="text-2xs text-ink-faint">
        Leases auto-release after 120 s (SKIP-LOCKED). Dead jobs hold their reservation so codes are never
        double-burned; needs_manual items surface on the override desk.
      </p>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "@/components/icon";
import type { AcFlashDealRow, AcRuleRow, AcRuleState } from "./admin-data";
import { AcDenseTable, AcPill } from "./AcUi";
import { formatUSD } from "@/components/ui/price";

/* AcRules — PAGE-098 pricing-rule engine: activate/pause/draft toggles
   + flash-deal board (live/queued) with compare-at delta math.          */

const STATE_CHIP: Record<AcRuleState, { tone: "ok" | "neutral" | "accent"; label: string }> = {
  active: { tone: "ok", label: "Active" },
  paused: { tone: "neutral", label: "Paused" },
  draft: { tone: "accent", label: "Draft" },
};

const DEAL_CHIP = {
  live: { tone: "ok", label: "Live" },
  queued: { tone: "accent", label: "Queued" },
} as const;

export function AcRules({ rules, deals }: { rules: AcRuleRow[]; deals: AcFlashDealRow[] }) {
  const [rows, setRows] = useState<AcRuleRow[]>(rules);
  const [note, setNote] = useState<string | null>(null);

  function toggle(row: AcRuleRow) {
    const next: AcRuleState = row.state === "active" ? "paused" : "active";
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, state: next } : r)));
    setNote(`${row.name} set to ${next} — sweep logs the change into the guard audit trail`);
  }

  return (
    <div className="space-y-4">
      {note && (
        <p role="status" className="flex items-center gap-2 rounded-tile-md bg-ok-soft px-4 py-3 text-xs font-medium text-ok">
          <Check className="size-4" aria-hidden /> {note}
        </p>
      )}

      <AcDenseTable
        label="Pricing rules engine"
        minWidth="1020px"
        head={["Rule", "Kind", "Condition", "Action", "SKUs", "Last run", "State", "Actions"]}
      >
        {rows.map((r) => (
          <tr key={r.id}>
            <th scope="row" className="px-4 py-3 text-start font-semibold text-ink">
              {r.name}
            </th>
            <td className="px-4 py-3 text-ink-soft capitalize">{r.kind.replace("-", " ")}</td>
            <td className="px-4 py-3 text-ink-soft">{r.condition}</td>
            <td className="px-4 py-3 text-ink-soft">{r.action}</td>
            <td className="px-4 py-3 text-ink-soft">{r.skus}</td>
            <td className="px-4 py-3 text-ink-faint">{r.lastRunAgo}</td>
            <td className="px-4 py-3">
              <AcPill tone={STATE_CHIP[r.state].tone}>{STATE_CHIP[r.state].label}</AcPill>
            </td>
            <td className="px-4 py-3">
              <button
                type="button"
                onClick={() => toggle(r)}
                className={`cursor-pointer rounded-pill px-3 py-1.5 text-xs font-semibold transition-colors hover:brightness-95 ${
                  r.state === "active" ? "bg-warn-soft text-warn" : "bg-ok-soft text-ok"
                }`}
              >
                {r.state === "active" ? "Pause" : "Activate"}
              </button>
            </td>
          </tr>
        ))}
      </AcDenseTable>

      <section aria-label="Flash deals" className="rounded-tile border border-line bg-card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold text-ink">Flash-deal board</h2>
          <p className="text-2xs text-ink-faint">live deals strike the storefront compare-at tag automatically</p>
        </div>
        <AcDenseTable label="Flash deals" minWidth="820px" head={["SKU", "Game", "Pack", "Retail", "Compare-at", "Strike %", "State"]}>
          {deals.map((d) => {
            const strikePct = d.compareAtCents ? ((d.compareAtCents - d.retailCents) / d.compareAtCents) * 100 : 0;
            return (
              <tr key={d.skuId}>
                <th scope="row" className="px-4 py-3 text-start font-semibold text-ink">
                  <Link href={`/admin/catalog/denominations/${d.skuId}/edit`} className="cursor-pointer text-accent">
                    {d.sku}
                  </Link>
                </th>
                <td className="px-4 py-3 text-ink-soft">{d.gameName}</td>
                <td className="px-4 py-3 text-ink-soft">{d.label}</td>
                <td className="px-4 py-3 font-semibold text-ink">{formatUSD(d.retailCents)}</td>
                <td className="px-4 py-3 text-ink-faint">
                  <s>{formatUSD(d.compareAtCents)}</s>
                </td>
                <td className="px-4 py-3 text-ink-soft">{strikePct.toFixed(1)}%</td>
                <td className="px-4 py-3">
                  <AcPill tone={DEAL_CHIP[d.state].tone}>{DEAL_CHIP[d.state].label}</AcPill>
                </td>
              </tr>
            );
          })}
        </AcDenseTable>
      </section>
    </div>
  );
}

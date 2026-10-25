"use client";

import { useState } from "react";
import { ArrowDown, Check, Refresh } from "@/components/icon";
import type { AcBreaker, AcRouteRow } from "./admin-data";
import { AcDenseTable, AcPill } from "./AcUi";

/* AcSupplierRoutes — PAGE-101a failover waterfall: reorder via up/down
   stepper, breaker state derived per route, save appears only when dirty. */

const BREAKER_CHIP: Record<AcBreaker, { tone: "ok" | "warn" | "danger"; label: string }> = {
  closed: { tone: "ok", label: "Closed" },
  "half-open": { tone: "warn", label: "Half-open" },
  open: { tone: "danger", label: "Open" },
};

export function AcSupplierRoutes({ routes }: { routes: AcRouteRow[] }) {
  const [rows, setRows] = useState<AcRouteRow[]>(routes);
  const original = routes.map((r) => r.id).join("|");
  const dirty = rows.map((r) => r.id).join("|") !== original;

  function move(index: number, dir: -1 | 1) {
    const next = index + dir;
    if (next < 0 || next >= rows.length) return;
    setRows((prev) => {
      const copy = [...prev];
      [copy[index], copy[next]] = [copy[next], copy[index]];
      return copy.map((r, i) => ({ ...r, order: i + 1 }));
    });
  }

  return (
    <div className="space-y-3">
      {dirty && (
        <p role="status" className="rounded-tile-md bg-butter px-4 py-3 text-xs font-medium text-ink">
          Waterfall order changed — orders will now try the cheaper route first and fall down on breaker trips.
        </p>
      )}

      <AcDenseTable
        label="Supplier route waterfall"
        minWidth="1020px"
        head={["Order", "Route", "Coverage", "Mode", "Cost Δ", "Latency", "Success", "Breaker", "Reorder"]}
      >
        {rows.map((r, i) => (
          <tr key={r.id}>
            <th scope="row" className="px-4 py-3 text-start font-display font-bold text-ink">
              {r.order}
            </th>
            <td className="px-4 py-3 font-semibold text-ink">{r.name}</td>
            <td className="px-4 py-3 text-ink-soft">{r.coverage}</td>
            <td className="px-4 py-3 text-ink-faint">{r.mode === "direct-api" ? "Direct API" : "Voucher"}</td>
            <td className="px-4 py-3 text-ink-soft">{r.costDeltaPct === 0 ? "baseline" : `+${r.costDeltaPct}%`}</td>
            <td className="px-4 py-3 text-ink-soft">{(r.latencyMs / 1000).toFixed(1)}s</td>
            <td className="px-4 py-3 text-ink-soft">{r.successPct}%</td>
            <td className="px-4 py-3">
              <AcPill tone={BREAKER_CHIP[r.breaker].tone}>{BREAKER_CHIP[r.breaker].label}</AcPill>
            </td>
            <td className="px-4 py-3">
              <span className="inline-flex overflow-hidden rounded-pill border border-line">
                <button
                  type="button"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  aria-label={`Move ${r.name} up in the retry order`}
                  className="flex size-8 cursor-pointer items-center justify-center border-e border-line bg-canvas text-ink-soft transition-colors hover:bg-card disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowDown className="size-3.5 rotate-180" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === rows.length - 1}
                  aria-label={`Move ${r.name} down in the retry order`}
                  className="flex size-8 cursor-pointer items-center justify-center bg-canvas text-ink-soft transition-colors hover:bg-card disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowDown className="size-3.5" aria-hidden />
                </button>
              </span>
            </td>
          </tr>
        ))}
      </AcDenseTable>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!dirty}
          onClick={() => setRows([...rows])}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-pill bg-ink px-4 text-xs font-semibold text-canvas transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Check className="size-3.5" aria-hidden /> Save waterfall order
        </button>
        <button
          type="button"
          onClick={() => setRows(routes)}
          disabled={!dirty}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-pill border border-line bg-canvas px-4 text-xs font-semibold text-ink-soft disabled:opacity-45"
        >
          <Refresh className="size-3.5" aria-hidden /> Reset
        </button>
        <span className="text-2xs text-ink-faint">
          Breakers trip after 3 failed probes in 30 s; half-open routes probe 1-in-10 checkouts first.
        </span>
      </div>
    </div>
  );
}

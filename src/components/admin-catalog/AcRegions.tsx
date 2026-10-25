"use client";

import { useMemo, useState } from "react";
import type { AcDenominationRow, AcRegion } from "./admin-data";
import { acHasRegionOverride, acOverrideMultiplier, acRegionPrice } from "./admin-data";
import { AcDenseTable, AcBitButton } from "./AcUi";

/* AcRegions — PAGE-099 regional pricing: game-selection chips reveal a
   denomination × region matrix; pinned PPP override cells ring accent.  */

export function AcRegions({
  rows,
  regions,
}: {
  rows: AcDenominationRow[];
  regions: AcRegion[];
}) {
  const games = useMemo(
    () => [...new Map(rows.map((r) => [r.gameSlug, r.gameName])).entries()],
    [rows],
  );
  const [gameSlug, setGameSlug] = useState(games[0]?.[0] ?? "");
  const [usaOnly, setUsaOnly] = useState(false);

  const gameRows = rows.filter((r) => r.gameSlug === gameSlug);
  const shownRegions = usaOnly ? regions.filter((r) => r.code === "US") : regions;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Choose a game's price sheet">
        {games.map(([slug, name]) => (
          <AcBitButton key={slug} on={gameSlug === slug} onClick={() => setGameSlug(slug)}>
            {name}
          </AcBitButton>
        ))}
        <AcBitButton on={usaOnly} onClick={() => setUsaOnly((v) => !v)} tone="warn">
          USD baseline only
        </AcBitButton>
      </div>

      {gameRows.length > 0 && (
        <AcDenseTable
          label={`Regional price sheet — denominations × ${shownRegions.length} regions`}
          minWidth={usaOnly ? "420px" : "1080px"}
          head={["SKU", ...shownRegions.map((r) => `${r.code} · ${r.currency}`)]}
        >
          {gameRows.map((r) => (
            <tr key={r.id}>
              <th scope="row" className="px-4 py-3 text-start font-semibold text-ink">
                <span className="block">{r.sku}</span>
                <span className="block text-2xs font-medium text-ink-faint">{r.label}</span>
              </th>
              {shownRegions.map((reg) => {
                const pinned = acHasRegionOverride(r.sku, reg.code);
                const base = acRegionPrice(r.retailCents, reg);
                const cell = pinned
                  ? acRegionPrice(Math.round(r.retailCents * acOverrideMultiplier(reg.code)), reg)
                  : base;
                return (
                  <td key={reg.code} className={`px-4 py-3 ${pinned ? "bg-accent-soft/70 font-semibold text-accent" : "text-ink-soft"}`}>
                    {cell}
                    {pinned && (
                      <span className="ms-1 text-2xs">
                        <span className="sr-only">— manually pinned PPP override</span>
                        <span aria-hidden>*</span>
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </AcDenseTable>
      )}

      <p className="text-2xs text-ink-faint" role="status">
        Formula: USD retail × FX rate × PPP index. Cells marked * carry a manually pinned multiplier — FX
        guards (PAGE-098, TRY/NGN) re-rate everything else overnight.
      </p>
    </div>
  );
}

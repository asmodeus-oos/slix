/* PAGE-127 done — /admin/finance/currencies */

import { Globe, Refresh, AlertTriangle } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd, AhDelta } from "@/components/admin-heat/ah-ui";
import { AhSpark } from "@/components/admin-heat/ah-charts";
import { AhFxRates, AhFxSync, AhFxExposure, ahUsd } from "@/components/admin-heat/admin-data";

export const metadata = { title: "FX currency matrix" };

/* Exchange-rate matrix against the USD baseline: ECB / OpenExchangeRates
   sync, buy/sell spreads with volatility buffers, and net exposure per pair.
   Rates are display-only; the margin math lives in the settlement engine. */

const volatileCount = AhFxRates.filter((r) => r.volatile).length;
const biggestExposure = [...AhFxExposure].sort(
  (a, b) => Math.abs(b.positionCents) - Math.abs(a.positionCents),
)[0];

export default function CurrenciesPage() {
  return (
    <AdminShell
      title="FX currency matrix"
      subtitle="Platform rates against USD baseline — ECB / OpenExchangeRates sync with volatility buffers"
      actions={
        <Badge tone="accent" dot={false}>
          <Refresh className="size-3" aria-hidden />
          30 min sync
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AhKpi label="Pairs managed" value={String(AhFxRates.length)} hint="median rate age 0 min" />
          <AhKpi label="Buffered (volatile)" value={`${volatileCount} of ${AhFxRates.length}`} hint="+2…+6% customer-sell margin" />
          <AhKpi
            label="Largest exposure"
            value={ahUsd(Math.abs(biggestExposure.positionCents))}
            hint={`${biggestExposure.code} net short`}
          />
          <AhKpi label="Failsafe state" value="armed" hint="stale > 2h ⇒ freeze quote" />
        </div>

        {/* Rate matrix */}
        <AhTableWrap label="Exchange rate matrix">
          <thead>
            <tr>
              <AhTh>Pair</AhTh>
              <AhTh align="end">Mid</AhTh>
              <AhTh align="end">Buy</AhTh>
              <AhTh align="end">Sell</AhTh>
              <AhTh align="end">Spread</AhTh>
              <AhTh align="end">Buffer</AhTh>
              <AhTh>Last 14 syncs</AhTh>
              <AhTh align="end">Synced</AhTh>
            </tr>
          </thead>
          <tbody>
            {AhFxRates.map((r) => {
              const spread = ((r.sell - r.buy) / r.mid) * 100;
              return (
                <tr key={r.code}>
                  <AhTd>
                    <span className="flex items-center gap-2">
                      <span className="flex size-7 items-center justify-center rounded-tile-md bg-card-muted font-mono text-2xs font-bold text-ink-soft">
                        {r.code}
                      </span>
                      <span>
                        <span className="font-semibold text-ink">{r.name}</span>
                        {r.volatile && (
                          <Badge tone="warn" dot={false} className="ms-2">
                            volatile
                          </Badge>
                        )}
                      </span>
                    </span>
                  </AhTd>
                  <AhTd align="end" className="font-mono font-semibold text-ink">
                    {r.mid}
                  </AhTd>
                  <AhTd align="end" className="font-mono text-ink-soft">
                    {r.buy}
                  </AhTd>
                  <AhTd align="end" className="font-mono text-ink-soft">
                    {r.sell}
                  </AhTd>
                  <AhTd align="end">
                    <span className="tnum font-mono">{spread.toFixed(1)}%</span>
                  </AhTd>
                  <AhTd align="end">
                    <span className={`tnum font-mono ${r.volatile ? "font-semibold text-warn" : "text-ink-soft"}`}>
                      +{r.bufferPct}%
                    </span>
                  </AhTd>
                  <AhTd>
                    <AhSpark
                      points={r.history}
                      color={r.volatile ? "var(--warn)" : "var(--accent)"}
                      height={28}
                      className="block h-7 w-24"
                    />
                  </AhTd>
                  <AhTd align="end">
                    <span className="tnum font-mono text-2xs text-ink-faint">{r.syncedAt.replace("2026-10-24 ", "")}</span>
                  </AhTd>
                </tr>
              );
            })}
          </tbody>
        </AhTableWrap>

        <div className="grid gap-3 lg:grid-cols-12">
          {/* Exposure */}
          <AhCard title="Open FX exposure" note="unsettled customer-currency positions" icon={<Globe className="size-4" />} className="lg:col-span-7">
            <ul className="flex flex-col">
              {AhFxExposure.map((e, i, arr) => (
                <li key={e.code} className={`flex items-center gap-3 py-3 ${i < arr.length - 1 ? "border-b border-line" : ""}`}>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-tile-md bg-card-muted font-mono text-2xs font-bold text-ink-soft">
                    {e.code}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="tnum font-mono text-[13px] font-semibold text-ink">{ahUsd(e.positionCents)}</p>
                    <p className="text-2xs text-ink-faint">net position vs USD reserve</p>
                  </div>
                  <AhDelta pct={e.gainPct} />
                </li>
              ))}
            </ul>
          </AhCard>

          {/* Sync policy */}
          <AhCard title="Sync pipeline" icon={<Refresh className="size-4" />} className="lg:col-span-5">
            <dl className="flex flex-col">
              {[
                { k: "Source", v: AhFxSync.source },
                { k: "Interval", v: AhFxSync.interval },
                { k: "Failsafe", v: AhFxSync.failsafe },
                { k: "Buffers", v: AhFxSync.buffer },
              ].map((row, i, a) => (
                <div key={row.k} className={`py-2.5 ${i < a.length - 1 ? "border-b border-line" : ""}`}>
                  <dt className="text-2xs font-semibold uppercase tracking-wider text-ink-faint">{row.k}</dt>
                  <dd className="mt-0.5 text-[13px] text-ink-soft">{row.v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 rounded-tile-md bg-card-muted px-3.5 py-3 text-2xs leading-relaxed text-ink-soft" role="note">
              <span className="mb-1 flex items-center gap-1.5 font-semibold text-warn">
                <AlertTriangle className="size-3.5" aria-hidden />
                Rate-change audit
              </span>
              Every mid/buy/sell write is journaled with the upstream fix timestamp; deltas above buffer trigger a
              settlement review before the next payout batch.
            </p>
          </AhCard>
        </div>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            Display-only matrix — customer quoting multiplies mid by the pair buffer, then applies gateway FX spread at
            capture. Settlement journals book FX effects to <strong className="text-ink">revenue:fx-gain</strong> /
            <strong className="text-ink"> expense:fx-loss</strong> explicitly, one currency per journal.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}

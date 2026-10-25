/* PAGE-125 done — /admin/finance/gateways */

import { Coins, Percent } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { AhCard, AhTableWrap, AhTh, AhTd } from "@/components/admin-heat/ah-ui";
import { AhSpark } from "@/components/admin-heat/ah-charts";
import { AhGateways, ahUsd } from "@/components/admin-heat/admin-data";

export const metadata = { title: "Gateways" };

/* Payment gateway settlements & fee analyzer (huge_plan PAGE-125).
   Effective fee % (realized incl. fixed fees + FX slippage) vs the contractual
   MDR decides routing efficiency.                                          */

export default function GatewaysPage() {
  const volumeTotal = AhGateways.reduce((a, g) => a + g.volume30dCents, 0);
  const feeTotal = AhGateways.reduce((a, g) => a + (g.volume30dCents * g.effectiveBps) / 10_000, 0);

  return (
    <AdminShell
      title="Gateways"
      subtitle="Settlement rails, effective fees and reconciliation health per provider"
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Tile className="p-4">
            <p className="text-2xs font-semibold uppercase tracking-wider text-ink-faint">Tracked volume · 30d</p>
            <p className="tnum mt-1.5 font-mono text-2xl font-bold text-ink">{ahUsd(volumeTotal)}</p>
          </Tile>
          <Tile className="p-4">
            <p className="text-2xs font-semibold uppercase tracking-wider text-ink-faint">Realized cost of taking</p>
            <p className="tnum mt-1.5 font-mono text-2xl font-bold text-warn">{ahUsd(feeTotal)}</p>
          </Tile>
          <Tile tint="sage" className="p-4">
            <p className="text-2xs font-semibold uppercase tracking-wider text-ink-faint">Blended effective</p>
            <p className="tnum mt-1.5 font-mono text-2xl font-bold text-ok">
              {((feeTotal / volumeTotal) * 10_000).toFixed(0)} bps
            </p>
          </Tile>
        </div>

        <AhTableWrap label="Payment gateway providers">
          <thead>
            <tr>
              <AhTh>Provider</AhTh>
              <AhTh>Rails</AhTh>
              <AhTh align="end">Contract MDR</AhTh>
              <AhTh align="end">Fixed</AhTh>
              <AhTh align="end">Effective</AhTh>
              <AhTh align="end">Volume 30d</AhTh>
              <AhTh align="end">Auth rate</AhTh>
              <AhTh>Next recon</AhTh>
              <AhTh>Status</AhTh>
            </tr>
          </thead>
          <tbody>
            {AhGateways.map((g) => {
              const effWide = g.effectiveBps - g.mdrBps;
              return (
                <tr key={g.name}>
                  <AhTd>
                    <div>
                      <p className="font-semibold text-ink">{g.name}</p>
                      <p className="text-2xs text-ink-faint">{g.fxNote}</p>
                    </div>
                  </AhTd>
                  <AhTd>
                    <span className="rounded-pill bg-card-muted px-2 py-0.5 text-2xs text-ink-soft">{g.rails}</span>
                  </AhTd>
                  <AhTd align="end" className="font-mono">
                    {(g.mdrBps / 100).toFixed(2)}%
                  </AhTd>
                  <AhTd align="end" className="font-mono">
                    {g.fixedCents ? ahUsd(g.fixedCents) : "—"}
                  </AhTd>
                  <AhTd align="end">
                    <span className="flex flex-col items-end">
                      <span className={`font-mono font-semibold ${effWide > 40 ? "text-danger" : effWide > 15 ? "text-warn" : "text-ok"}`}>
                        {(g.effectiveBps / 100).toFixed(2)}%
                      </span>
                      <span className="text-2xs text-ink-faint">
                        {effWide === 0 ? "on contract" : `+${(effWide / 100).toFixed(2)}pp slippage`}
                      </span>
                    </span>
                  </AhTd>
                  <AhTd align="end" className="font-mono">
                    {ahUsd(g.volume30dCents)}
                  </AhTd>
                  <AhTd align="end" className="tnum">
                    {g.rails === "crypto" ? <span className="text-ink-faint">n/a</span> : `${g.authRate.toFixed(1)}%`}
                  </AhTd>
                  <AhTd className="tnum text-xs text-ink-soft">{g.reconDate}</AhTd>
                  <AhTd>
                    <Badge tone={g.status === "live" ? "ok" : g.status === "degraded" ? "warn" : "danger"}>
                      {g.status}
                    </Badge>
                  </AhTd>
                </tr>
              );
            })}
          </tbody>
        </AhTableWrap>

        <div className="grid gap-3 lg:grid-cols-2">
          <AhCard title="Routing efficiency levers" icon={<Percent className="size-4" />}>
            <ul className="flex flex-col gap-2.5">
              {[
                "Apple Pay settles through Stripe rails at contract MDR with zero fixed fee — push remains there.",
                "PayPal cross-border surcharge makes BR/ID routing costlier than crypto (130 bps) — checkout sorts accordingly.",
                "Slix Wallet carries no MDR: upstream card funding is the only cost — keep funded balances under 30-day outflow.",
                "SEA e-wallet PSP is degraded (84.6% auth): traffic shifts to cards + crypto until drop below 90% for 48 h.",
              ].map((t) => (
                <li key={t} className="flex gap-2.5 text-[13px] leading-relaxed text-ink-soft">
                  <Coins className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </AhCard>

          <AhCard title="Recon burn-down" icon={<Coins className="size-4" />} note="unsettled volume per recons cycle">
            <div className="h-24">
              <AhSpark
                points={[412, 388, 351, 366, 312, 284, 302, 241, 218, 232, 186, 151, 128, 97]}
                color="var(--warn)"
                className="h-full w-full"
              />
            </div>
            <p className="mt-2 text-2xs text-ink-faint">
              Unsettled balance (k$) dropped from $412k to $97k over 14 recon cycles. Any provider aging &gt; 7
              days flags here.
            </p>
          </AhCard>
        </div>
      </div>
    </AdminShell>
  );
}

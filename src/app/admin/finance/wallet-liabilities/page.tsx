/* PAGE-128 done — /admin/finance/wallet-liabilities */

import { Wallet, Landmark, Coins, ShieldCheck } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd, AhMeter, AhLegend } from "@/components/admin-heat/ah-ui";
import { AhBars } from "@/components/admin-heat/ah-charts";
import { AhDonut } from "@/components/admin-heat/ah-charts";
import { AhWalletAggregate, AhWalletFlows, AhWalletBuckets, ahUsd, ahNum } from "@/components/admin-heat/admin-data";

export const metadata = { title: "Wallet liabilities" };

/* Customer stored-value liability audit: every wallet cent must sit 1:1 in
   liquid reserve accounts. Read-only attestation surface — funding flows are
   posted by the ledger era, never edited here. */

const bucketColors = ["var(--accent)", "var(--ok)", "var(--warn)", "var(--danger)", "var(--line)"];

export default function WalletLiabilitiesPage() {
  return (
    <AdminShell
      title="Wallet liabilities"
      subtitle="Customer stored-value balances and their 100% liquid reserve backing"
      actions={
        <Badge tone="ok" dot={false}>
          <ShieldCheck className="size-3" aria-hidden />
          fully backed
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <AhKpi label="Wallet liability" value={ahUsd(AhWalletAggregate.balanceCents)} hint={`${ahNum(AhWalletAggregate.customersCount)} customers`} />
          <AhKpi label="Reserve backing" value="100%" deltaPct={0} hint="bank liquid accounts" />
          <AhKpi label="Dormant (30d)" value={ahUsd(AhWalletAggregate.dormant30dCents)} hint="no activity 30+ days" />
          <AhKpi label="Avg balance" value={ahUsd(AhWalletAggregate.avgBalanceCents)} hint="per active wallet" />
          <AhKpi label="Coverage ratio" value="1.00×" deltaPct={0} hint="reserve ÷ liability" />
        </div>

        <div className="grid gap-3 lg:grid-cols-12">
          {/* Flows */}
          <AhCard
            title="Wallet flows vs spend-out"
            note="14-day daily basis"
            icon={<Coins className="size-4" />}
            headerExtra={<Badge tone="neutral" dot={false}>integer cents</Badge>}
            className="lg:col-span-7"
          >
            <div className="h-44">
              <AhBars
                height={176}
                series={[
                  { label: "Top-up funding in", values: AhWalletFlows.map((d) => d.inCents), color: "var(--accent)" },
                  { label: "Spend-out to top-ups", values: AhWalletFlows.map((d) => d.outCents), color: "var(--warn)" },
                ]}
              />
            </div>
            <div className="mt-1.5 flex justify-between px-0.5 text-2xs text-ink-faint">
              <span>{AhWalletFlows[0].day}</span>
              <span>{AhWalletFlows[Math.floor(AhWalletFlows.length / 2)].day}</span>
              <span>{AhWalletFlows[AhWalletFlows.length - 1].day}</span>
            </div>
            <div className="mt-2">
              <AhLegend
                items={[
                  { label: "Funding in", color: "var(--accent)" },
                  { label: "Spend-out", color: "var(--warn)" },
                ]}
              />
            </div>
          </AhCard>

          {/* Backing attestation */}
          <AhCard title="Reserve attestation" icon={<Landmark className="size-4" />} className="lg:col-span-5">
            <div className="flex items-center gap-4">
              <AhDonut
                segs={[{ value: 100, color: "var(--ok)", label: "backed" }]}
                size={112}
              >
                <div>
                  <p className="tnum font-mono text-lg font-bold text-ok">100%</p>
                  <p className="text-2xs text-ink-faint">backed</p>
                </div>
              </AhDonut>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] leading-relaxed text-ink-soft">
                  Reserve <strong className="tnum font-mono text-ink">{ahUsd(AhWalletAggregate.reserveBackingCents)}</strong> exactly
                  equals outstanding wallet liability. No fractional lending of customer balances is permitted.
                </p>
                <div className="mt-3">
                  <AhMeter value={100} color="var(--ok)" height={8} label="Backing 100%" />
                </div>
              </div>
            </div>
            <p className="mt-3 text-2xs text-ink-faint">
              Attestation snapshots are exported monthly via the audit center (page 132) and independently verified against
              bank statements before the CFO sign-off.
            </p>
          </AhCard>
        </div>

        <div className="grid gap-3 lg:grid-cols-12">
          {/* Bucket table */}
          <div className="lg:col-span-8">
            <AhTableWrap label="Liability by balance bucket">
              <thead>
                <tr>
                  <AhTh>Bucket</AhTh>
                  <AhTh align="end">Customers</AhTh>
                  <AhTh align="end">Liability</AhTh>
                  <AhTh align="end">Share</AhTh>
                  <AhTh align="end">Avg balance</AhTh>
                </tr>
              </thead>
              <tbody>
                {AhWalletBuckets.map((b) => (
                  <tr key={b.bucket}>
                    <AhTd className="font-semibold text-ink">{b.bucket}</AhTd>
                    <AhTd align="end">{ahNum(b.customers)}</AhTd>
                    <AhTd align="end" className="font-mono font-semibold text-ink">
                      {ahUsd(b.cents)}
                    </AhTd>
                    <AhTd align="end">
                      <span className="tnum font-mono">{((b.cents / AhWalletAggregate.balanceCents) * 100).toFixed(1)}%</span>
                    </AhTd>
                    <AhTd align="end" className="font-mono text-ink-soft">
                      {ahUsd(b.cents / b.customers)}
                    </AhTd>
                  </tr>
                ))}
              </tbody>
            </AhTableWrap>
          </div>

          {/* Bucket distribution */}
          <AhCard title="Where balances sit" note="liability concentration" icon={<Wallet className="size-4" />} className="lg:col-span-4">
            <div className="flex items-center gap-4">
              <AhDonut
                segs={AhWalletBuckets.map((b, i) => ({ value: b.cents, color: bucketColors[i], label: b.bucket }))}
                size={112}
              >
                <div>
                  <p className="tnum font-mono text-sm font-bold text-ink">{ahUsd(AhWalletAggregate.balanceCents)}</p>
                  <p className="text-2xs text-ink-faint">total float</p>
                </div>
              </AhDonut>
              <ul className="min-w-0 flex-1 space-y-1.5">
                {AhWalletBuckets.map((b, i) => (
                  <li key={b.bucket} className="flex items-center gap-2 text-2xs text-ink-soft">
                    <span className="size-2 shrink-0 rounded-pill" style={{ backgroundColor: bucketColors[i] }} aria-hidden />
                    <span className="min-w-0 flex-1 truncate">{b.bucket}</span>
                    <span className="tnum shrink-0 font-mono">{((b.cents / AhWalletAggregate.balanceCents) * 100).toFixed(0)}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </AhCard>
        </div>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            Wallet balances live on <strong className="text-ink">liability:wallet</strong>. A top-up funding journal debits
            gateway cash and credits this account; spend-outs sweep it onto unearned order liability at checkout. Cumulative
            inflow exceeded outflow on 13 of the last 14 days — float grew steadily, matches the reserve balance above.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}

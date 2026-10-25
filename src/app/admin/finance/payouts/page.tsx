/* PAGE-131 done — /admin/finance/payouts */

import { Banknote, Send, Lock, Clock } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd } from "@/components/admin-heat/ah-ui";
import { AhPayouts, AhPayoutPolicy, ahUsd, ahNum } from "@/components/admin-heat/admin-data";

export const metadata = { title: "Payout wire engine" };

/* Merchant & supplier payout wire engine: SEPA / SWIFT / USDT TRC20 batches
   that pre-fund supplier floats and settle volume rebates. Dual-control
   approval gates every wire-release, matching the ledger payouts. */

const scheduledTotal = AhPayouts.reduce((a, p) => a + p.scheduledCents, 0);
const heldBatch = AhPayouts.filter((p) => p.status === "held");
const nextRun = [...AhPayouts].sort((a, b) => a.nextRun.localeCompare(b.nextRun))[0];

export default function PayoutsPage() {
  return (
    <AdminShell
      title="Payout wire engine"
      subtitle="Batch wires to pre-fund supplier floats — SEPA, SWIFT, USDT TRC20 with dual-control release"
      actions={
        <Badge tone="accent" dot={false}>
          FINANCE_DIRECTOR scope
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AhKpi label="Scheduled batch" value={ahUsd(scheduledTotal)} hint={`${ahNum(AhPayouts.length)} payouts queued`} />
          <AhKpi label="Held for review" value={String(heldBatch.length)} hint={heldBatch.map((p) => p.supplier).join(", ")} />
          <AhKpi
            label="Next wire run"
            value={nextRun.nextRun.split(" ")[0]}
            hint={`${nextRun.supplier} at ${nextRun.nextRun.split(" ")[1]}`}
          />
          <AhKpi label="Rails in play" value="3" hint="SEPA · SWIFT · TRC20" deltaPct={0} />
        </div>

        {/* Batch table */}
        <AhTableWrap label="Scheduled payout batches">
          <thead>
            <tr>
              <AhTh>Supplier</AhTh>
              <AhTh>Rail</AhTh>
              <AhTh>Country</AhTh>
              <AhTh align="end">Cash threshold</AhTh>
              <AhTh align="end">Scheduled</AhTh>
              <AhTh align="end">Next run</AhTh>
              <AhTh align="end">Status</AhTh>
            </tr>
          </thead>
          <tbody>
            {[...AhPayouts].sort((a, b) => b.scheduledCents - a.scheduledCents).map((p) => {
              const over = p.scheduledCents >= p.amountThresholdCents;
              return (
                <tr key={p.supplier}>
                  <AhTd className="font-semibold text-ink">{p.supplier}</AhTd>
                  <AhTd>
                    <Badge tone={p.rail === "USDT TRC20" ? "warn" : p.rail === "SEPA" ? "ok" : "accent"} dot={false}>
                      {p.rail}
                    </Badge>
                  </AhTd>
                  <AhTd className="text-ink-soft">{p.country}</AhTd>
                  <AhTd align="end" className="font-mono text-ink-soft">
                    {ahUsd(p.amountThresholdCents)}
                  </AhTd>
                  <AhTd align="end" className="font-mono font-semibold text-ink">
                    {ahUsd(p.scheduledCents)}
                    {over && <span className="ms-1.5 text-2xs font-normal text-ok">over-threshold</span>}
                  </AhTd>
                  <AhTd align="end">
                    <span className="tnum font-mono text-2xs text-ink-faint">{p.nextRun}</span>
                  </AhTd>
                  <AhTd align="end">
                    <Badge tone={p.status === "scheduled" ? "accent" : p.status === "held" ? "warn" : "ok"} dot={false}>
                      {p.status}
                    </Badge>
                  </AhTd>
                </tr>
              );
            })}
          </tbody>
        </AhTableWrap>

        <div className="grid gap-3 lg:grid-cols-12">
          {/* Release controls */}
          <AhCard title="Wire release controls" icon={<Lock className="size-4" />} note="dual-control enforced" className="lg:col-span-7">
            <ul className="space-y-2.5 text-[13px] text-ink-soft">
              {AhPayoutPolicy.map((t, i) => (
                <li key={i} className="flex items-start gap-2">
                  {i === 0 ? (
                    <Lock className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                  ) : i === 1 ? (
                    <Banknote className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                  ) : (
                    <Clock className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                  )}
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-tile-md bg-card-muted px-3.5 py-3">
              <Badge tone="warn" dot={false}>
                2 approvals staged
              </Badge>
              <span className="text-2xs text-ink-faint">
                Approver A (finance.mgr) signed 22:11Z — waiting on approver B before wires execute. Exports a batch file
                reference per rail on release.
              </span>
              <Send className="ml-auto size-4 text-ink-faint" aria-hidden />
            </div>
          </AhCard>

          {/* Rail economics */}
          <AhCard title="Rail economics" className="lg:col-span-5">
            <dl className="flex flex-col">
              {[
                { k: "SEPA (EUR venues)", v: "0–1.2 cént per payout, same-day" },
                { k: "SWIFT (BR / TH / ID)", v: "$14–32 per wire, T+2" },
                { k: "USDT TRC20", v: "≈ 1 USDT per transfer, 1–3 min" },
              ].map((row, i, a) => (
                <div key={row.k} className={`py-2.5 ${i < a.length - 1 ? "border-b border-line" : ""}`}>
                  <dt className="text-2xs font-semibold uppercase tracking-wider text-ink-faint">{row.k}</dt>
                  <dd className="mt-0.5 text-[13px] text-ink-soft">{row.v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-2xs text-ink-faint">
              Wire fees post to <strong className="tnum font-mono">expense:cogs:fees</strong> with the payout journal —
              never netted from the suppliers&apos; amount.
            </p>
          </AhCard>
        </div>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            The wire engine is the cash outflow leg of float pre-funding — spend-side checks track the supplier liability
            from the COGS deliveries. Nothing here writes directly; a released batch is journaled against{" "}
            <strong className="text-ink">liability:suppliers</strong> in the ledger.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}

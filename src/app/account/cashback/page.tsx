/* PAGE-069 done — /account/cashback (promo cashback balance + history + redeem) */

import { Check, Clock, Coins, Wallet, X } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Tile } from "@/components/ui/tile";
import { formatUSD } from "@/components/ui/price";
import { AcPageTitle, AcStat } from "@/components/account/kit";
import { AC_CASHBACK, AC_CASHBACK_ROWS, acFmtDate } from "@/components/account/demo-data";

export const metadata = { title: "Cashback" };

const STATE_LABEL: Record<typeof AC_CASHBACK_ROWS[number]["state"], { label: string; tone: "ok" | "warn" | "neutral" }> = {
  credited: { label: "Credited", tone: "ok" },
  pending: { label: "Pending", tone: "warn" },
  "expired-window": { label: "Expired", tone: "neutral" },
};

export default function CashbackPage() {
  const canRedeem = AC_CASHBACK.balanceCents >= AC_CASHBACK.redeemMinCents;
  const credited = AC_CASHBACK_ROWS.filter((r) => r.state === "credited").reduce((s, r) => s + r.amountCents, 0);

  return (
    <div className="grid gap-3 md:grid-cols-12 md:gap-4">
      <div className="md:col-span-12">
        <AcPageTitle
          eyebrow="Loyalty"
          title="Cashback"
          intro="Seasonal and streak campaigns stack 2–3% promo cashback on top of your tier rate. Redeem the whole pile straight into your wallet."
        />
      </div>

      {/* Balance + redeem */}
      <Tile tint="butter" className="flex flex-col p-6 md:col-span-5">
        <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">Redeemable now</p>
        <p className="tnum mt-1 font-display text-5xl font-bold text-ink">{formatUSD(AC_CASHBACK.balanceCents, { compact: true })}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge tone="warn" dot={false}><Clock className="size-3" aria-hidden /> {formatUSD(AC_CASHBACK.pendingCents, { compact: true })} pending</Badge>
          <Badge tone="accent" dot={false}><Coins className="size-3" aria-hidden /> {formatUSD(credited, { compact: true })} credited</Badge>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-ink-soft">
          One click moves the full balance into your wallet — no fees, no expiry once credited.
          Minimum redeem is <span className="tnum font-semibold text-ink">{formatUSD(AC_CASHBACK.redeemMinCents, { compact: true })}</span>.
        </p>
        <ButtonLink href="/account/wallet" variant="accent" size="md" className={`mt-4 self-start ${!canRedeem ? "pointer-events-none opacity-45" : ""}`} aria-disabled={!canRedeem}>
          <Wallet className="size-4" aria-hidden />{canRedeem ? "Redeem into wallet" : "Below redeem minimum"}
        </ButtonLink>
        <p className="mt-2 text-xs text-ink-faint">Lands in the wallet instantly. Pending amounts keep rolling in.</p>
      </Tile>

      {/* Lifetime stats */}
      <Tile tint="sage" className="p-6 md:col-span-7">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <AcStat label="Lifetime cashback" value={formatUSD(AC_CASHBACK.lifetimeCents, { compact: true })} hint="All campaigns, ever" />
          <AcStat label="Gold rate" value="2%" hint="Wallet cashback on every top-up" />
          <AcStat label="Best bonus" value="+3%" hint="Autumn gift-card fest week" />
        </div>
        <div className="mt-5 rounded-tile-md border border-line bg-card p-4 text-sm leading-relaxed text-ink-soft">
          <p className="font-semibold text-ink">How cashback lands</p>
          <ul className="mt-2 flex flex-col gap-1.5">
            <li className="flex items-start gap-2"><Coins className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden /> Campaign cashback posts here first — your tier cashback goes straight to the wallet.</li>
            <li className="flex items-start gap-2"><Clock className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden /> Pending rows settle within 7 days of the order unblocking escrow.</li>
            <li className="flex items-start gap-2"><Check className="mt-0.5 size-3.5 shrink-0 text-ok" aria-hidden /> Credited amounts never expire, but claim windows on “one-time” bonuses are 30 days.</li>
          </ul>
        </div>
      </Tile>

      {/* History */}
      <Tile tint="card" className="p-0 md:col-span-12 md:p-0">
        <div
          tabIndex={0}
          role="region"
          aria-label="Cashback history, scrollable table"
          className="overflow-x-auto rounded-tile"
        >
          <table className="w-full min-w-[34rem] text-start text-sm">
            <caption className="sr-only">
              Cashback history: campaign, date, amount and state. Color is reinforced by Credited/Pending/Expired labels.
            </caption>
            <thead>
              <tr className="border-b border-line text-2xs tracking-widest text-ink-faint uppercase">
                <th scope="col" className="px-4 py-3 text-start font-semibold md:px-6">Campaign</th>
                <th scope="col" className="px-3 py-3 text-start font-semibold">Date</th>
                <th scope="col" className="px-3 py-3 text-end font-semibold">Amount</th>
                <th scope="col" className="px-4 py-3 text-end font-semibold md:px-6">State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {AC_CASHBACK_ROWS.map((r) => {
                const s = STATE_LABEL[r.state];
                const isForfeit = r.state === "expired-window";
                return (
                  <tr key={`${r.campaign}-${r.at}`} className="transition-colors hover:bg-card-muted">
                    <th scope="row" className="px-4 py-3 text-start font-medium text-ink md:px-6">{r.campaign}</th>
                    <td className="tnum px-3 py-3 whitespace-nowrap text-ink-soft">{acFmtDate(r.at)}</td>
                    <td className={`tnum px-3 py-3 text-end font-semibold ${isForfeit ? "text-ink-faint line-through" : "text-ok"}`}>
                      {isForfeit ? "−" : "+"}{formatUSD(r.amountCents, { compact: true })}
                    </td>
                    <td className="px-4 py-3 text-end md:px-6">
                      {isForfeit ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-faint">
                          <X className="size-3" aria-hidden /> Missed window
                        </span>
                      ) : (
                        <Badge tone={s.tone}>{s.label}</Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Tile>
    </div>
  );
}

/* PAGE-066 done — /account/rewards (loyalty tiers + voucher catalog) */

import { Check, Gift, Star, Ticket, X } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { Button, ButtonLink } from "@/components/ui/button";
import { AcMeter, AcPageTitle } from "@/components/account/kit";
import { AC_NEXT_TIER, AC_NEXT_TIER_AT, AC_POINTS, AC_TIERS, AC_TIER, AC_VOUCHERS } from "@/components/account/demo-data";

export const metadata = { title: "Rewards" };

export default function RewardsPage() {
  const currentIdx = AC_TIERS.findIndex((t) => t.name === AC_TIER);

  return (
    <div className="grid gap-3 md:grid-cols-12 md:gap-4">
      <div className="md:col-span-12">
        <AcPageTitle
          eyebrow="Loyalty"
          title="Reward center"
          intro="Every dollar spent earns points. Climb the tier ladder, then trade points for store credit, Nitro and merch."
        />
      </div>

      {/* Points + tier progress */}
      <Tile tint="butter" className="p-6 md:col-span-5">
        <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">Points balance</p>
        <p className="tnum mt-1 font-display text-5xl font-bold text-ink">{AC_POINTS.toLocaleString("en-US")}</p>
        <div className="mt-5">
          <AcMeter value={AC_POINTS} max={AC_NEXT_TIER_AT} label={`Progress to ${AC_NEXT_TIER}`} />
          <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-ink-soft">
            <span>Current tier: <Badge tone="warn" dot={false} className="ms-1">{AC_TIER}</Badge></span>
            <span className="tnum">{(AC_NEXT_TIER_AT - AC_POINTS).toLocaleString("en-US")} pts to {AC_NEXT_TIER}</span>
          </div>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-ink-faint">
          You earn <span className="tnum font-semibold text-ink">15</span> points per $1 at {AC_TIER} — plus 2% wallet cashback on every top-up.
        </p>
      </Tile>

      {/* Tier benefits matrix */}
      <Tile tint="card" className="p-4 md:col-span-7 md:p-6">
        <div
          tabIndex={0}
          role="region"
          aria-label="Tier benefits matrix"
          className="overflow-x-auto"
        >
          <table className="w-full min-w-[30rem] text-start text-sm">
            <caption className="sr-only">Loyalty tier ladder and benefits</caption>
            <thead>
              <tr className="border-b border-line text-2xs tracking-widest text-ink-faint uppercase">
                <th scope="col" className="py-2.5 pe-3 text-start font-semibold">Tier</th>
                <th scope="col" className="tnum px-3 py-2.5 text-start font-semibold">At points</th>
                <th scope="col" className="px-3 py-2.5 text-start font-semibold">Cashback</th>
                <th scope="col" className="py-2.5 text-start font-semibold">Extras</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {AC_TIERS.map((t, i) => (
                <tr key={t.name} className={i === currentIdx ? "bg-accent-soft/60" : "transition-colors hover:bg-card-muted"}>
                  <th scope="row" className="py-3 pe-3 text-start font-semibold text-ink">
                    {t.name}
                    {i === currentIdx && <Badge tone="warn" dot={false} className="ms-2">You</Badge>}
                  </th>
                  <td className="tnum px-3 py-3 text-ink-soft">{t.minPoints.toLocaleString("en-US")}</td>
                  <td className="px-3 py-3 text-ink-soft">{t.cashback}</td>
                  <td className="py-3">
                    <ul className="flex flex-wrap gap-x-3 gap-y-1">
                      {t.extras.map((e) => (
                        <li key={e} className="flex items-center gap-1 text-xs text-ink-soft">
                          <Check className="size-3 text-ok" aria-hidden /> {e}
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Tile>

      {/* Voucher catalog */}
      <div className="md:col-span-12">
        <h2 className="mb-3 flex items-center gap-2 font-display text-xl font-bold text-ink">
          <Ticket className="size-5" aria-hidden /> Voucher exchange
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {AC_VOUCHERS.map((v) => {
            const affordable = AC_POINTS >= v.costPoints;
            return (
              <Tile key={v.code} tint={v.tone} className="flex flex-col gap-2 p-5">
                <p className="font-display font-bold text-ink">{v.title}</p>
                <p className="text-sm leading-snug text-ink-soft">{v.desc}</p>
                <p className="tnum text-xs font-semibold text-ink-faint">Code: {v.code} · {v.costPoints.toLocaleString("en-US")} pts</p>
                <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                  <p className={`tnum flex items-center gap-1.5 text-sm font-bold ${affordable ? "text-ink" : "text-ink-faint"}`}>
                    <Star className={`size-4 ${affordable ? "text-warn" : ""}`} aria-hidden />
                    {v.costPoints.toLocaleString("en-US")}
                  </p>
                  <Button variant={affordable ? "accent" : "secondary"} size="sm" disabled={!affordable}>
                    <Gift className="size-4" aria-hidden /> Redeem
                  </Button>
                </div>
              </Tile>
            );
          })}
        </ul>
        <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-ink-faint">
          <X className="mt-0.5 size-4 shrink-0" aria-hidden />
          Points never expire while your account is active. Vouchers are single-use and non-transferable.
        </p>
        <ButtonLink href="/account/wallet" variant="secondary" size="sm" className="mt-3">
          See wallet effect of store credit
        </ButtonLink>
      </div>
    </div>
  );
}

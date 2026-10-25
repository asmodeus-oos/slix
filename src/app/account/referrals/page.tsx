/* PAGE-067 done — /account/referrals (affiliate dashboard + ladder chart) */

import { ArrowRight, Refresh, Star, Zap } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { Button, ButtonLink } from "@/components/ui/button";
import { AcPageTitle, AcStat } from "@/components/account/kit";
import { AcCopyChip } from "@/components/account/copy-chip";
import {
  AC_PAYOUT_MIN, AC_REFERRAL_CODE, AC_REFERRAL_LADDER, AC_REFERRAL_LADDER_LABELS,
  AC_REFERRAL_LINK, AC_REFERRAL_STATS,
} from "@/components/account/demo-data";
import { formatUSD } from "@/components/ui/price";

export const metadata = { title: "Referrals" };

function LadderChart() {
  const max = Math.max(...AC_REFERRAL_LADDER);
  const w = 240, h = 72;
  const step = w / (AC_REFERRAL_LADDER.length - 1);
  const pts = AC_REFERRAL_LADDER
    .map((v, i) => `${(i * step).toFixed(1)},${(h - 6 - (v / max) * (h - 12)).toFixed(1)}`)
    .join(" ");

  return (
    <div className="mt-4">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label={`Weekly referral clicks over the last 7 weeks: ${AC_REFERRAL_LADDER.join(", ")}`}
        className="w-full"
      >
        <polyline
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-accent"
          points={pts}
        />
        {AC_REFERRAL_LADDER.map((v, i) => (
          <circle
            key={i}
            cx={(i * step).toFixed(1)}
            cy={(h - 6 - (v / max) * (h - 12)).toFixed(1)}
            r="3"
            className="fill-accent"
          />
        ))}
      </svg>
      <ul className="tnum mt-1 flex justify-between text-2xs text-ink-faint">
        {AC_REFERRAL_LADDER_LABELS.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </div>
  );
}

export default function ReferralsPage() {
  const payoutReady = AC_REFERRAL_STATS.earningsCents >= AC_PAYOUT_MIN;

  return (
    <div className="grid gap-3 md:grid-cols-12 md:gap-4">
      <div className="md:col-span-12">
        <AcPageTitle
          eyebrow="Affiliate"
          title="Referral program"
          intro="Share your link, earn a cut of every top-up your audience makes. Works for streamers, squad leads and regular customers alike."
        />
      </div>

      {/* Invite code */}
      <Tile tint="sage" className="flex flex-col p-6 md:col-span-5">
        <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">Your invite code</p>
        <AcCopyChip value={AC_REFERRAL_CODE} label="Referral code" className="mt-3" />
        <AcCopyChip value={AC_REFERRAL_LINK} label="Referral link" className="mt-2" />
        <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-soft">Commission</dt>
            <dd className="tnum font-semibold text-ink">5% per order · 12 months</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-soft">Payout minimum</dt>
            <dd className="tnum font-semibold text-ink">{formatUSD(AC_PAYOUT_MIN, { compact: true })}</dd>
          </div>
        </dl>
        <Button variant="secondary" size="sm" className="mt-4 self-start"><Refresh className="size-4" aria-hidden /> Regenerate code</Button>
      </Tile>

      {/* Live stats */}
      <Tile tint="card" className="p-6 md:col-span-7">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <AcStat label="Clicks" value={AC_REFERRAL_STATS.clicks.toLocaleString("en-US")} />
          <AcStat label="Sign-ups" value={AC_REFERRAL_STATS.signups} />
          <AcStat label="Orders" value={AC_REFERRAL_STATS.orders} />
          <AcStat
            label="Earnings"
            value={formatUSD(AC_REFERRAL_STATS.earningsCents, { compact: true })}
            hint="Lifetime commission"
          />
        </div>
        <LadderChart />
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
          <p className="flex-1 text-sm text-ink-soft">
            Earnings track above the <span className="tnum font-semibold text-ink">{formatUSD(AC_PAYOUT_MIN, { compact: true })}</span> payout minimum.
          </p>
          <Button variant={payoutReady ? "accent" : "secondary"} size="sm">Request payout</Button>
        </div>
      </Tile>

      {/* Assets + leaderboard */}
      <div className="grid gap-3 md:col-span-8">
        <Tile tint="sky" className="flex flex-wrap items-center gap-4 p-5">
          <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-tile-md bg-card">
            <Zap className="size-5 text-accent" />
          </span>
          <p className="min-w-0 flex-1 text-sm text-ink-soft">
            Stream overlays, banner kits and audience coupons live in the assets kit — they convert about 2× better than a bare link.
          </p>
          <ButtonLink href="/account/referrals/assets" variant="secondary" size="sm">
            Open assets kit
          </ButtonLink>
        </Tile>
      </div>
      <Tile tint="blush" className="flex items-center gap-4 p-5 md:col-span-4">
        <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-tile-md bg-card">
          <Star className="size-5 text-warn" />
        </span>
        <div className="min-w-0">
          <p className="font-display font-bold text-ink">Leaderboard</p>
          <p className="tnum text-sm text-ink-soft">You are #14 of 3,102 this season</p>
          <Badge tone="accent" dot={false} className="mt-1">Top 1% — November</Badge>
        </div>
        <ArrowRight className="size-4 shrink-0 text-ink-faint" aria-hidden />
      </Tile>
    </div>
  );
}

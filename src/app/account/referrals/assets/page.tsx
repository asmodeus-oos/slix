/* PAGE-068 done — /account/referrals/assets (affiliate banner kit + overlay + coupons) */

import { Check, Ticket, Zap } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tile } from "@/components/ui/tile";
import { AcCopyChip } from "@/components/account/copy-chip";
import { AcPageTitle } from "@/components/account/kit";
import { AC_COUPONS } from "@/components/account/demo-data";

export const metadata = { title: "Affiliate assets" };

/* Award-winning banner mock #1 — the wide storefront strip. */
function BannerWide() {
  return (
    <svg viewBox="0 0 280 60" role="img" aria-label="Wide banner: Slix — instant game top-ups, coupon NOVA5" className="w-full">
      <rect x="1" y="1" width="278" height="58" rx="14" className="fill-accent" />
      <text x="18" y="27" className="fill-white font-display text-[15px] font-bold">SLIX</text>
      <text x="18" y="44" className="fill-white/85 text-[10px] font-semibold">Game top-ups, delivered in 10 s</text>
      <rect x="176" y="18" width="86" height="26" rx="13" className="fill-white" />
      <text x="196" y="35" className="fill-accent text-[11px] font-bold">NOVA5</text>
    </svg>
  );
}

/* Square profile/stream promo tile. */
function BannerSquare() {
  return (
    <svg viewBox="0 0 96 96" role="img" aria-label="Square banner: 5 percent off your first top-up with Nova" className="mx-auto w-full max-w-40">
      <rect x="2" y="2" width="92" height="92" rx="18" className="fill-sage" />
      <text x="48" y="42" textAnchor="middle" className="fill-ink font-display text-[13px] font-bold">−5%</text>
      <text x="48" y="58" textAnchor="middle" className="fill-ink text-[8px] font-semibold">first top-up</text>
      <text x="48" y="76" textAnchor="middle" className="fill-ink/70 font-mono text-[8px] font-bold">NOVA5</text>
    </svg>
  );
}

const OVERLAY_TICKS = [
  { who: "NovaPlays", what: "800 Robux", when: "12 s ago" },
  { who: "Firefly", what: "310 Diamonds", when: "4 min ago" },
  { who: "Nova ML", what: "706 Diamonds", when: "19 min ago" },
];

export default function ReferralAssetsPage() {
  return (
    <div className="grid gap-3 md:grid-cols-12 md:gap-4">
      <div className="md:col-span-12">
        <AcPageTitle
          eyebrow="Affiliate kit"
          title="Assets & banners"
          intro="Drop-in banners, a stream overlay widget and personal coupon codes — assets kit links convert about 2× better than a bare referral link."
        />
      </div>

      {/* Banners */}
      <Tile tint="sky" className="p-6 md:col-span-7">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">Banner kit</h2>
          <Badge tone="accent" dot={false} className="tnum">6 files · SVG</Badge>
        </div>
        <div className="mt-4 space-y-4">
          <div className="rounded-tile-md border border-line bg-card p-4">
            <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">Wide 728×90</p>
            <div className="mt-3"><BannerWide /></div>
            <div className="mt-3 flex items-center justify-between">
              <p className="tnum text-xs text-ink-faint">1.9 KB · 728×90</p>
              <Button variant="secondary" size="sm">Download SVG</Button>
            </div>
          </div>
          <div className="rounded-tile-md border border-line bg-card p-4">
            <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">Square 300×300</p>
            <div className="mt-3"><BannerSquare /></div>
            <div className="mt-3 flex items-center justify-between">
              <p className="tnum text-xs text-ink-faint">1.2 KB · 300×300</p>
              <Button variant="secondary" size="sm">Download SVG</Button>
            </div>
          </div>
        </div>
      </Tile>

      {/* Stream overlay widget */}
      <div className="grid gap-3 md:col-span-5">
        <Tile tint="card" className="p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <Zap className="size-4 text-accent" aria-hidden /> Stream overlay
            </h2>
            <Badge tone="ok">OBS-ready</Badge>
          </div>
          <div className="mt-4 rounded-tile-md border border-line bg-card-muted p-4">
            <p className="flex items-center gap-1.5 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
              <span aria-hidden className="size-1.5 rounded-pill bg-danger" /> Live ticker — recent top-ups
            </p>
            <ul className="mt-3 divide-y divide-line">
              {OVERLAY_TICKS.map((t) => (
                <li key={t.who} className="flex items-baseline justify-between gap-2 py-2 text-sm first:pt-0 last:pb-0">
                  <span className="min-w-0 truncate font-semibold text-ink">{t.who}</span>
                  <span className="tnum shrink-0 text-ink-soft">{t.what}</span>
                  <span className="tnum shrink-0 text-2xs text-ink-faint">{t.when}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-xs text-ink-faint">480×92 px · attributed automatically</p>
            <Button variant="accent" size="sm">Copy widget URL</Button>
          </div>
        </Tile>

        {/* Personal coupon codes */}
        <Tile tint="butter" className="p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
            <Ticket className="size-4 text-accent" aria-hidden /> Your audience coupons
          </h2>
          <ul className="mt-4 space-y-3">
            {AC_COUPONS.map((c) => (
              <li key={c.code}>
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={c.active ? "ok" : "neutral"}>{c.active ? "Active" : "Paused"}</Badge>
                  <p className="truncate text-xs text-ink-soft">{c.note}</p>
                </div>
                <AcCopyChip value={c.code} label="Coupon code" className="mt-2" />
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-start gap-1.5 text-xs leading-relaxed text-ink-faint">
            <Check className="mt-0.5 size-3.5 shrink-0 text-ok" aria-hidden />
            Redeems count as your referral orders — commission is still 5%.
          </p>
          <Button variant="secondary" size="sm" className="mt-3">Create new coupon</Button>
        </Tile>
      </div>
    </div>
  );
}

/* PAGE-011 done — /region-selector global region & currency selector page */

import { Suspense } from "react";
import Link from "next/link";
import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfGridSkeleton } from "@/components/storefront/SfGridSkeleton";
import { Tile } from "@/components/ui/tile";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { Globe, Refresh, Shield } from "@/components/icon";

export const metadata = { title: "Region & currency" };

type SP = Record<string, string | string[] | undefined>;

const s = (v: string | string[] | undefined): string => (typeof v === "string" ? v : "");

interface Region {
  country: string;
  currency: string;
  stores: string;
  note: string;
}

/* Currency table — subset the plan names plus major supported markets.
   Display-currency only: settled in USD, converted at checkout with the
   live mid-market rate disclosed before payment.                        */

const REGIONS: Region[] = [
  { country: "United States", currency: "USD", stores: "US store codes", note: "Default display currency and the store region for all gift cards this phase." },
  { country: "Eurozone (EU)", currency: "EUR", stores: "USD cards · EUR display", note: "Prices display in EUR; wallet cards still redeem on US accounts." },
  { country: "United Kingdom", currency: "GBP", stores: "USD cards · GBP display", note: "Turkey/UK store codes have a separate roadmap slot." },
  { country: "Saudi Arabia", currency: "SAR", stores: "USD cards · SAR display", note: "Local wallets (Mada) planned via regional gateway." },
  { country: "United Arab Emirates", currency: "AED", stores: "USD cards · AED display", note: "Prices display in AED at checkout conversion." },
  { country: "Brazil", currency: "BRL", stores: "USD cards · BRL display", note: "Brazil-store PUBG pricing arrives with direct channels." },
  { country: "India", currency: "INR", stores: "USD cards · INR display", note: "UPI rails planned; cards remain US-store." },
  { country: "Pakistan", currency: "PKR", stores: "USD cards · PKR display", note: "JazzCash/Easypaisa planned via regional gateway." },
  { country: "Türkiye", currency: "TRY", stores: "USD cards · TRY display", note: "Turkey-store Steam codes: announced, not yet live." },
  { country: "Japan", currency: "JPY", stores: "USD cards · JPY display", note: "Konbini payments planned." },
  { country: "Philippines", currency: "PHP", stores: "USD cards · PHP display", note: "GCash planned; UniPin channel already serves direct top-ups." },
  { country: "Mexico", currency: "MXN", stores: "USD cards · MXN display", note: "OXXO planned; bill-free fortnight windows on direct games." },
];

/* GeoIP is listed as static copy this phase: prices settle in USD and
   conversion happens at checkout, so there is nothing to pre-select
   server-side yet — the "detected" chip communicates the default.       */

const CURRENCIES = [...new Set(REGIONS.map((r) => r.currency))];

async function RegionBody({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = s(sp.q).trim().toLowerCase();

  const list = q
    ? REGIONS.filter(
        (r) =>
          r.country.toLowerCase().includes(q) ||
          r.currency.toLowerCase().includes(q) ||
          r.stores.toLowerCase().includes(q)
      )
    : REGIONS;

  return (
    <div className="grid gap-3 lg:grid-cols-[260px_1fr]">
      <Tile tint="card" className="h-fit p-5">
        <form method="GET" action="/region-selector" aria-label="Search countries and currencies">
          <label htmlFor="q" className="mb-1 block text-xs font-medium text-ink-soft">
            Country or currency
          </label>
          <input
            id="q"
            name="q"
            type="search"
            placeholder="e.g. Brazil or BRL"
            className="h-11 w-full rounded-tile-md border border-line bg-card px-3 text-sm text-ink focus-visible:border-accent focus-visible:outline-hidden"
          />
          <button
            type="submit"
            className="mt-4 h-11 w-full cursor-pointer rounded-pill bg-ink px-4 text-sm font-medium text-canvas transition-all duration-150 hover:bg-ink/85 active:scale-[0.98]"
          >
            Search regions
          </button>
        </form>

        <div className="mt-5">
          <p className="mb-2 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
            Display currencies
          </p>
          <ul className="tnum flex flex-wrap gap-1.5">
            {CURRENCIES.map((c) => (
              <li key={c} className="rounded-pill bg-card-muted px-2.5 py-1 text-2xs font-semibold text-ink-soft">
                {c}
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-5 text-2xs leading-relaxed text-ink-faint">
          Selecting a display currency never changes what your game or store receives — only how
          prices are shown to you.
        </p>
      </Tile>

      <div>
        {/* GeoIP indicator — static until localization ships (spec note) */}
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-tile-md bg-card-muted px-4 py-3">
          <Globe className="size-4 text-accent" aria-hidden />
          <p className="text-sm text-ink-soft">
            Auto-detected near: <strong className="text-ink">United States (USD)</strong>
          </p>
          <Badge tone="neutral">GeoIP detection activates with localization</Badge>
        </div>

        <p className="tnum mb-3 text-xs text-ink-faint" aria-live="polite">
          Showing {list.length} of {REGIONS.length} regions
        </p>

        {list.length === 0 ? (
          <EmptyState
            icon={<Globe className="size-8" aria-hidden />}
            title="No region matches that search"
            body="Try the full names (Brazil), or a currency code (BRL, PKR, TRY)."
          />
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-label="Supported regions and display currencies"
            className="overflow-x-auto rounded-tile bg-card p-5 shadow-tile md:p-6"
          >
            <table className="w-full min-w-md border-collapse text-sm">
              <caption className="mb-3 text-start font-display text-lg font-bold text-ink">
                Store regions &amp; display currencies
              </caption>
              <thead>
                <tr className="text-2xs uppercase tracking-wider text-ink-faint">
                  <th scope="col" className="pb-2 text-start font-semibold">Country</th>
                  <th scope="col" className="pb-2 text-start font-semibold">Currency</th>
                  <th scope="col" className="pb-2 text-start font-semibold">Shelf status</th>
                  <th scope="col" className="pb-2 text-start font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((r) => (
                  <tr key={r.country} className="text-ink">
                    <td className="py-2.5 font-medium">{r.country}</td>
                    <td className="tnum py-2.5 font-semibold text-accent">{r.currency}</td>
                    <td className="py-2.5 text-ink-soft">{r.stores}</td>
                    <td className="py-2.5 text-2xs leading-snug text-ink-faint">{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function RegionSelectorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfPageHero
        eyebrow="Global regions"
        badge={{ tone: "neutral", label: "Display currency, not account region" }}
        tint="sky"
        title="Region &amp; currency selector"
        intro="Pick how prices display in your country — your receiving account keeps its own store region, and gift cards always name the store country they are bound to."
      />

      <div className="mt-6">
        <Suspense fallback={<SfGridSkeleton count={1} cols="grid-cols-1" cardClass="h-96" />}>
          <RegionBody searchParams={searchParams} />
        </Suspense>
      </div>

      <ul className="mt-10 grid gap-3 sm:grid-cols-2">
        <Tile tint="butter" className="flex items-start gap-3 p-6">
          <Refresh className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
          <div>
            <h2 className="font-semibold text-ink">Exchange rates, disclosed</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Non-USD display prices convert at the live mid-market rate when you check out — the
              exact rate and any bank FX spread appear on the payment summary before you confirm.
              We never pad the rate silently.
            </p>
          </div>
        </Tile>
        <Tile tint="sage" className="flex items-start gap-3 p-6">
          <Shield className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden />
          <div>
            <h2 className="font-semibold text-ink">Why gift cards stay US-store</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              A code only redeems where its store country matches the receiving account. This
              phase&apos;s vault is USA-store, so every card page says so before you pay —
              mirroring our{" "}
              <Link href="/gift-cards" className="font-semibold text-accent underline-offset-2 hover:underline">
                region notice
              </Link>
              .
            </p>
          </div>
        </Tile>
      </ul>
    </div>
  );
}

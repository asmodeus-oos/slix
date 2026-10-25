/* PAGE-006 done — /gift-cards/[slug] gift card purchase page */

import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfCrumb } from "@/components/storefront/SfCrumb";
import { SfBuyFlow } from "@/components/storefront/SfBuyFlow";
import { SfSteps } from "@/components/storefront/SfSteps";
import { SfGridSkeleton } from "@/components/storefront/SfGridSkeleton";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { GIFT_CARDS } from "@/lib/catalog";
import {
  getCatalogDetail,
  getGiftCards,
  vaultStockOf,
  type ProductSummary,
} from "@/lib/storefront-cache";
import { Clock, Shield, Copy, Globe, Book } from "@/components/icon";
import { formatUSD } from "@/components/ui/price";

export const metadata = { title: "Gift card top-up" };

export function generateStaticParams() {
  return GIFT_CARDS.map((c) => ({ slug: c.slug }));
}

/* Redemption guide: no-JS "tabs" as sibling <details> disclosures —
   PC, Mobile, Web each fail open to plain collapsible steps.            */

function RedemptionGuides({ name }: { name: string }) {
  const pc: { title: string; body: string }[] = [
    { title: "Open the desktop client", body: `Launch ${name} (or Steam) on your PC and sign in to the account your order targets.` },
    { title: "Find the wallet or payments screen", body: "Look for “Redeem a code”, “Add funds” or the gift card icon under the account menu." },
    { title: "Paste the code exactly", body: "Copy from your order page with one click — the code is case-insensitive but must be complete, with no added spaces." },
  ];
  const mobile: { title: string; body: string }[] = [
    { title: "Open the store app", body: `${name} balances redeem inside the official app — use the app store installed on your device.` },
    { title: "Go to account → redeem", body: "The redeem field usually sits under payments, subscriptions or account settings." },
    { title: "Paste and confirm", body: "Paste, tap confirm, and the balance shows immediately. Take a screenshot of the confirmation." },
  ];
  const web: { title: string; body: string }[] = [
    { title: "Visit the store's redeem page", body: "Sign in on the publisher's own website — never a third-party “checker” site, which exists to phish codes." },
    { title: "Enter or paste the code", body: "Virtual keyboards on tablets sometimes add a trailing space; type the last character manually if a paste fails." },
    { title: "Verify the credited amount", body: "The wallet balance should match your denomination. If it doesn't, open a ticket before buying anything." },
  ];
  const groups = [
    { key: "PC / desktop", steps: pc },
    { key: "Mobile", steps: mobile },
    { key: "Web", steps: web },
  ];
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {groups.map((g, i) => (
        <details key={g.key} className="rounded-tile-md bg-card-muted p-5" {...(i === 0 ? { open: true } : {})}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
            <span aria-hidden className="text-accent">
              <Book className="size-4" />
            </span>
            {g.key} · {name}
          </summary>
          <div className="mt-3">
            <SfSteps items={g.steps} />
          </div>
        </details>
      ))}
    </div>
  );
}

async function CardBody({ slug }: { slug: string }) {
  const detail: ProductSummary | undefined = await getCatalogDetail(slug);
  if (!detail) return null;
  const item = detail.item;
  const siblingStock = item.denominations.map((d) => ({ d, stock: vaultStockOf(d.sku) }));
  const lowestStock = Math.min(...siblingStock.map((s) => s.stock));

  return (
    <div className="mt-6 space-y-6">
      {/* Buy flow: denomination grid → payment → sticky summary */}
      <Tile tint="butter" id="buy" className="scroll-mt-24 p-6 md:p-8">
        <SfBuyFlow item={item} />
      </Tile>

      {/* Vault inventory table (keyboard-focusable scroll region) */}
      <div
        tabIndex={0}
        role="region"
        aria-label={`${item.name} vault inventory`}
        className="overflow-x-auto rounded-tile bg-card p-5 shadow-tile md:p-6"
      >
        <table className="w-full min-w-md border-collapse text-sm">
          <caption className="mb-3 text-start font-display text-lg font-bold text-ink">
            Digital code inventory — live vault
          </caption>
          <thead>
            <tr className="text-2xs uppercase tracking-wider text-ink-faint">
              <th scope="col" className="pb-2 text-start font-semibold">Value</th>
              <th scope="col" className="pb-2 text-start font-semibold">Codes in vault</th>
              <th scope="col" className="pb-2 text-start font-semibold">Fulfillment</th>
              <th scope="col" className="pb-2 text-end font-semibold">Price</th>
            </tr>
          </thead>
          <tbody className="tnum divide-y divide-line">
            {siblingStock.map(({ d, stock }) => (
              <tr key={d.sku} className="text-ink">
                <td className="py-2.5 font-medium">{d.label}</td>
                <td className="py-2.5 text-ink-soft">{stock.toLocaleString("en-US")} codes</td>
                <td className="py-2.5">
                  <Badge tone={stock > 150 ? "ok" : stock > 60 ? "warn" : "danger"} dot={false}>
                    {stock > 150 ? "In stock — instant" : stock > 60 ? "Low stock" : "Restocking"}
                  </Badge>
                </td>
                <td className="py-2.5 text-end font-semibold">{formatUSD(d.priceCents, { compact: true })}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 flex items-center gap-1.5 text-2xs text-ink-faint">
          <Clock className="size-3.5 text-ok" aria-hidden />
          Median card reveal ~{item.deliverySeconds}s. Vault counts refresh continuously; ordering a
          restocking tier queues you first when the lot lands.
        </p>
      </div>

      {/* Step-by-step redemption guide — PC / Mobile / Web */}
      <section aria-labelledby="redemption">
        <h2 id="redemption" className="mb-4 font-display text-xl font-bold text-ink md:text-2xl">
          How to redeem your code
        </h2>
        <RedemptionGuides name={item.name} />
      </section>

      <ul className="grid gap-3 sm:grid-cols-3">
        <Tile tint="sage" className="flex items-start gap-3 p-5">
          <Shield className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden />
          <div>
            <p className="font-semibold text-ink">Scanned &amp; verified</p>
            <p className="text-sm text-ink-soft">Supplier lots are batch-checked before any code is listed.</p>
          </div>
        </Tile>
        <Tile tint="blush" className="flex items-start gap-3 p-5">
          <Copy className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
          <div>
            <p className="font-semibold text-ink">One-click copy</p>
            <p className="text-sm text-ink-soft">Codes reveal on your order page with a copy button — no photos, no PDFs.</p>
          </div>
        </Tile>
        <Tile tint="sky" className="flex items-start gap-3 p-5">
          <Globe className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
          <div>
            <p className="font-semibold text-ink">USA-store only</p>
            <p className="text-sm text-ink-soft">
              {lowestStock > 0 ? "Every code in this vault binds to the United States store." : "Vault restocking; region labeling unchanged."}
            </p>
          </div>
        </Tile>
      </ul>
    </div>
  );
}

export default async function GiftCardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const known = GIFT_CARDS.find((c) => c.slug === slug);
  if (!known) notFound();

  const siblings = (await getGiftCards()).filter((p) => p.item.slug !== slug).slice(0, 4);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfCrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Gift cards", href: "/gift-cards" },
          { label: known.name },
        ]}
      />

      <div className="mt-3">
        <SfPageHero
          eyebrow={`${known.publisher} · USA store`}
          badge={{ tone: "ok", label: "Instant code delivery" }}
          tint={known.tint}
          title={<>Buy a {known.name} gift card</>}
          intro={
            <>
              <p className="tnum flex flex-wrap items-center gap-4 text-sm text-ink-soft">
                <span className="flex items-center gap-1.5"><Clock className="size-4 text-ok" aria-hidden />~{known.deliverySeconds}s median reveal</span>
                <span>from {formatUSD(known.denominations[0]?.priceCents ?? 0, { compact: true })}</span>
                <span>{known.publisher} voucher</span>
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href="#buy"
                  className="inline-flex h-11 cursor-pointer items-center rounded-pill bg-ink px-5 text-sm font-medium text-canvas transition-all duration-150 hover:bg-ink/85 active:scale-[0.98]"
                >
                  Pick a value
                </a>
                <Link
                  href="/how-it-works"
                  className="inline-flex h-11 items-center rounded-pill border border-ink/15 px-5 text-sm font-medium text-ink transition-colors hover:bg-canvas/30"
                >
                  Redemption guides
                </Link>
              </div>
            </>
          }
        />
      </div>

      {/* High-contrast region warning box (spec: before the denomination grid) */}
      <div
        role="region"
        aria-label="Region compatibility notice"
        className="mt-4 flex flex-col gap-3 rounded-tile border-2 border-warn bg-warn-soft p-5 md:flex-row md:items-center md:p-6"
      >
        <Globe className="size-6 shrink-0 text-warn" aria-hidden />
        <p className="max-w-3xl text-sm leading-relaxed text-ink">
          <strong className="text-ink">Region check before you pay:</strong> {known.name} codes sold
          here redeem only on an account whose store country is the{" "}
          <strong className="text-ink">United States</strong>. They will not validate on UK, EU,
          Turkey or Brazil accounts. Codes are single-use and become unrefundable the moment they
          are revealed.{" "}
          <Link href="/region-selector" className="font-semibold text-accent underline-offset-2 hover:underline">
            Confirm your store country →
          </Link>
        </p>
      </div>

      <Suspense fallback={<SfGridSkeleton count={6} cols="grid-cols-2 sm:grid-cols-3" cardClass="h-36" />}>
        <CardBody slug={slug} />
      </Suspense>

      <Suspense fallback={<SfGridSkeleton count={4} cols="grid-cols-2 sm:grid-cols-4" cardClass="h-44" />}>
        <div className="mt-10">
          <section aria-labelledby="other-cards">
            <h2 id="other-cards" className="mb-4 font-display text-xl font-bold text-ink md:text-2xl">
              Other gift cards
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {siblings.map((p) => (
                <li key={p.item.slug}>
                  <Link
                    href={`/gift-cards/${p.item.slug}`}
                    className="group flex h-full cursor-pointer flex-col justify-between gap-3 rounded-tile bg-card p-4 shadow-tile transition-all duration-200 ease-expo hover:-translate-y-0.5 hover:shadow-lift"
                  >
                    <p className="text-sm font-semibold leading-snug text-ink">{p.item.name}</p>
                    <p className="tnum text-2xs text-ink-faint">
                      ~{p.item.deliverySeconds}s · from {(p.fromCents / 100).toFixed(2)} USD
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </Suspense>
    </div>
  );
}

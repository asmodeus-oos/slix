"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Zap, Search } from "@/components/icon";
import { ThemeToggle } from "@/components/theme";

/* Admin chrome — isolated from the storefront: its own topbar, no cart/search,
   no account links; sessions/permissions come later (Phase 8). Denser tokens. */

const NAV: { group: string; items: { href: string; label: string }[] }[] = [
  {
    group: "Catalog",
    items: [
      { href: "/admin/catalog", label: "Catalog overview" },
      { href: "/admin/catalog/categories", label: "Categories" },
      { href: "/admin/catalog/games", label: "Games" },
      { href: "/admin/catalog/gift-cards", label: "Gift cards" },
      { href: "/admin/catalog/denominations", label: "Denominations" },
      { href: "/admin/catalog/pricing/rules", label: "Pricing rules" },
      { href: "/admin/catalog/pricing/regions", label: "Region pricing" },
      { href: "/admin/catalog/bulk-operations", label: "Bulk operations" },
      { href: "/admin/catalog/supplier-routes", label: "Supplier routes" },
      { href: "/admin/catalog/merchandising", label: "Merchandising" },
    ],
  },
  {
    group: "Inventory & suppliers",
    items: [
      { href: "/admin/inventory/vault", label: "Vault" },
      { href: "/admin/inventory/vault/upload", label: "Vault upload" },
      { href: "/admin/inventory/vault/audit", label: "Vault audit" },
      { href: "/admin/inventory/vault/quarantine", label: "Quarantine" },
      { href: "/admin/inventory/suppliers", label: "Suppliers" },
      { href: "/admin/inventory/suppliers/balances", label: "Supplier balances" },
      { href: "/admin/inventory/suppliers/telemetry", label: "Supplier telemetry" },
      { href: "/admin/inventory/alerts", label: "Stock alerts" },
      { href: "/admin/inventory/expirations", label: "Expirations" },
    ],
  },
  {
    group: "Orders & fulfillment",
    items: [
      { href: "/admin/orders", label: "Orders" },
      { href: "/admin/fulfillment/queue", label: "Fulfillment queue" },
      { href: "/admin/fulfillment/override", label: "Manual override" },
      { href: "/admin/orders/batch", label: "Batch tools" },
      { href: "/admin/orders/fraud-review", label: "Fraud review" },
    ],
  },
  {
    group: "Finance",
    items: [
      { href: "/admin/finance", label: "Finance home" },
      { href: "/admin/finance/ledger", label: "Ledger" },
      { href: "/admin/finance/ledger/adjustments", label: "Adjustments" },
      { href: "/admin/finance/gateways", label: "Gateways" },
      { href: "/admin/finance/cogs", label: "COGS" },
      { href: "/admin/finance/currencies", label: "Currencies" },
      { href: "/admin/finance/wallet-liabilities", label: "Wallet liabilities" },
      { href: "/admin/finance/tax", label: "Tax" },
      { href: "/admin/finance/disputes", label: "Disputes" },
      { href: "/admin/finance/payouts", label: "Payouts" },
      { href: "/admin/finance/audit-export", label: "Audit export" },
      { href: "/admin/finance/analytics/sku", label: "SKU analytics" },
      { href: "/admin/finance/forecasting", label: "Forecasting" },
    ],
  },
  {
    group: "Risk & compliance",
    items: [
      { href: "/admin/fraud", label: "Fraud home" },
      { href: "/admin/fraud/rules", label: "Rules" },
      { href: "/admin/fraud/blacklist", label: "Blacklist" },
      { href: "/admin/fraud/anomalies", label: "Anomalies" },
      { href: "/admin/compliance/kyc", label: "KYC" },
      { href: "/admin/compliance/aml", label: "AML" },
      { href: "/admin/security/events", label: "Security events" },
      { href: "/admin/security/bot-protection", label: "Bot protection" },
      { href: "/admin/compliance/sanctions", label: "Sanctions screening" },
    ],
  },
  {
    group: "Growth & system",
    items: [
      { href: "/admin/cms/banners", label: "Banners" },
      { href: "/admin/marketing/campaigns", label: "Campaigns" },
      { href: "/admin/marketing/coupons", label: "Coupons" },
      { href: "/admin/marketing/affiliates", label: "Affiliates" },
      { href: "/admin/cms/templates", label: "CMS templates" },
      { href: "/admin/cms/seo", label: "SEO" },
      { href: "/admin/settings/team", label: "Team" },
      { href: "/admin/settings/permissions", label: "Permissions" },
      { href: "/admin/system/telemetry", label: "Telemetry" },
    ],
  },
];

export function AdminTopbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-12 max-w-[1400px] items-center gap-3 px-4">
        <Link href="/admin" className="flex cursor-pointer items-center gap-2" aria-label="Admin home">
          <span className="flex size-7 items-center justify-center rounded-tile-md bg-ink text-canvas">
            <Zap className="size-3.5" aria-hidden />
          </span>
          <span className="font-display text-sm font-bold">Slix Ops</span>
        </Link>
        <span className="rounded-pill bg-warn-soft px-2.5 py-1 text-2xs font-semibold text-warn">
          Zero-trust perimeter
        </span>
        <form action="/admin/orders" role="search" className="ms-auto">
          <label htmlFor="admin-q" className="sr-only">
            Search orders
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-ink-faint" aria-hidden />
            <input
              id="admin-q"
              name="q"
              type="search"
              placeholder="Order # / player ID"
              className="h-9 w-56 cursor-text rounded-pill border border-line bg-card ps-8 pe-3 text-xs text-ink"
            />
          </div>
        </form>
        <ThemeToggle />
      </div>
    </header>
  );
}

export function AdminFooter() {
  return (
    <footer className="border-t border-line px-4 py-4 text-center text-2xs text-ink-faint">
      Slix Ops · internal console · every action is audit-logged
    </footer>
  );
}

export function AdminNav() {
  const pathname = usePathname();
  const groups = NAV.map((g) => (
    <section key={g.group}>
      <h2 className="mb-1.5 px-2 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
        {g.group}
      </h2>
      <ul>
        {g.items.map((i) => {
          const active = pathname === i.href || (pathname?.startsWith(i.href + "/") ?? false);
          return (
            <li key={i.href}>
              <Link
                href={i.href}
                aria-current={active ? "page" : undefined}
                className={`flex cursor-pointer items-center gap-2 rounded-tile-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-accent-soft text-accent"
                    : "text-ink-soft hover:bg-card hover:text-ink"
                }`}
              >
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  ));

  return (
    <nav
      aria-label="Admin sections"
      className="hidden h-max overflow-y-auto md:block md:sticky md:top-16 md:w-60 md:shrink-0"
    >
      <div className="space-y-4 border-e border-line pe-2 pb-8">{groups}</div>
    </nav>
  );
}

export function AdminMobileNav() {
  const groups = NAV.map((g) => (
    <ul key={g.group} className="flex flex-wrap gap-1.5">
      {g.items.map((i) => (
        <li key={i.href}>
          <Link
            href={i.href}
            className="block cursor-pointer rounded-pill bg-card px-3 py-2 text-xs font-medium text-ink-soft"
          >
            {i.label}
          </Link>
        </li>
      ))}
    </ul>
  ));
  return (
    <details className="md:hidden">
      <summary className="mb-2 cursor-pointer rounded-pill bg-card px-4 py-2.5 text-xs font-semibold text-ink-soft shadow-tile [&::-webkit-details-marker]:hidden">
        Admin sections
      </summary>
      <div className="space-y-3 rounded-tile border border-line p-3">{groups}</div>
    </details>
  );
}

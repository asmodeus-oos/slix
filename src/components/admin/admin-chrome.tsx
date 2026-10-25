"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Zap, Close } from "@/components/icon";
import { ThemeToggle } from "@/components/theme";

const PRIMARY_LINKS = [
  { href: "/admin", label: "Overview", icon: "grid" },
  { href: "/admin/orders", label: "Orders", icon: "orders" },
  { href: "/admin/catalog", label: "Catalog", icon: "products" },
  { href: "/admin/inventory/suppliers", label: "Suppliers", icon: "suppliers" },
  { href: "/admin/finance", label: "Finance & Ledger", icon: "finance" },
  { href: "/admin/fraud", label: "Fraud & Risk", icon: "fraud" },
  { href: "/admin/cms/banners", label: "Marketing & CMS", icon: "cms" },
  { href: "/admin/system/telemetry", label: "Telemetry", icon: "system" },
];

const SECONDARY_GROUPS = [
  {
    group: "Catalog & Routes",
    items: [
      { href: "/admin/catalog/categories", label: "Categories" },
      { href: "/admin/catalog/games", label: "Games" },
      { href: "/admin/catalog/denominations", label: "Denominations" },
      { href: "/admin/catalog/pricing/rules", label: "Pricing rules" },
      { href: "/admin/catalog/supplier-routes", label: "Routes" },
    ],
  },
  {
    group: "Operations & Vault",
    items: [
      { href: "/admin/inventory/vault", label: "Voucher vault" },
      { href: "/admin/fulfillment/queue", label: "Queue board" },
      { href: "/admin/orders/fraud-review", label: "Fraud review" },
      { href: "/admin/compliance/kyc", label: "KYC cases" },
      { href: "/admin/compliance/aml", label: "AML checks" },
    ],
  },
];

export function AdminTopbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* ── KVIST Floating Desktop Sidebar Tile ────────────────────────────── */}
      <aside className="fixed inset-y-3 left-3 z-30 hidden w-64 flex-col rounded-[28px] border border-line/70 bg-card p-4 shadow-tile lg:flex">
        {/* Header with Monogram and LIVE badge */}
        <div className="flex items-center justify-between px-2 pt-1 pb-4 border-b border-line/50">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 font-display text-[19px] font-bold tracking-tight text-ink"
          >
            <span className="grid size-7 place-items-center rounded-full bg-ink text-canvas">
              <Zap className="size-3.5" aria-hidden />
            </span>
            <span>Slix Ops</span>
          </Link>
          <span className="rounded-full bg-canvas px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ok border border-ok/20">
            ● LIVE
          </span>
        </div>

        {/* Primary KVIST-style nav list with sliding active pills */}
        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto pr-1">
          {PRIMARY_LINKS.map((link) => {
            const active =
              pathname === link.href ||
              (link.href !== "/admin" && (pathname?.startsWith(link.href) ?? false));

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative isolate flex h-10 items-center gap-3 rounded-2xl px-3.5 text-[14px] font-medium transition-colors ${
                  active
                    ? "text-canvas"
                    : "text-ink-soft hover:bg-canvas hover:text-ink"
                }`}
              >
                {active && (
                  <span className="absolute inset-0 -z-10 rounded-2xl bg-ink shadow-sm" />
                )}
                <span>{link.label}</span>
              </Link>
            );
          })}

          <div className="pt-4 mt-4 border-t border-line/50 space-y-3">
            {SECONDARY_GROUPS.map((g) => (
              <div key={g.group}>
                <p className="px-3 text-[10px] font-mono uppercase tracking-[0.14em] text-ink-faint">
                  {g.group}
                </p>
                <div className="mt-1 space-y-0.5">
                  {g.items.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`block rounded-xl px-3 py-1.5 text-[12px] font-medium transition-colors ${
                          active
                            ? "bg-accent-soft text-accent"
                            : "text-ink-soft hover:bg-canvas hover:text-ink"
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </nav>

        {/* Bottom Operator Telemetry Card */}
        <div className="mt-auto pt-3 border-t border-line/50 space-y-2">
          <div className="flex items-center gap-2.5 rounded-2xl bg-canvas p-2.5 border border-line/50">
            <div className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-[12px] font-semibold text-white">
              OP
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-ink">Operator Console</p>
              <p className="truncate font-mono text-[10px] text-ink-soft">audit-logged</p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* ── Mobile Header & Slide-in Drawer ───────────────────────────────── */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-card/85 px-4 py-3 backdrop-blur-lg lg:hidden">
        <Link href="/admin" className="inline-flex items-center gap-2 font-display text-[18px] font-bold text-ink">
          <span className="grid size-7 place-items-center rounded-full bg-ink text-canvas">
            <Zap className="size-3.5" aria-hidden />
          </span>
          <span>Slix Ops</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="grid size-10 place-items-center rounded-full border border-line bg-canvas text-ink"
            aria-label="Open navigation"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/25 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="tile absolute inset-y-2 left-2 flex w-[min(320px,85vw)] flex-col rounded-[28px] bg-card p-4 shadow-lift border border-line">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <span className="font-display text-lg font-bold text-ink">Navigation</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="grid size-8 place-items-center rounded-full bg-canvas text-ink hover:rotate-90 transition-transform"
              >
                <Close className="size-4" />
              </button>
            </div>
            <div className="mt-3 flex-1 overflow-y-auto space-y-1">
              {PRIMARY_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-xl px-3.5 py-2 text-[14px] font-medium ${
                    pathname === link.href ? "bg-ink text-canvas" : "text-ink hover:bg-canvas"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function AdminFooter() {
  return (
    <footer className="px-4 py-4 text-center font-mono text-[11px] text-ink-faint lg:pl-[17.5rem]">
      Slix Backoffice · Zero-trust perimeter · All operations signed & cryptographically journaled
    </footer>
  );
}

export function AdminNav() {
  // Desktop navigation is now integrated seamlessly into AdminTopbar floating sidebar
  return null;
}

export function AdminMobileNav() {
  return null;
}

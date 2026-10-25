"use client";

/* PAGE-055 shell part — AccountSidebar: sticky in-page nav, collapses to an
   accessible disclosure on mobile. Uses details-free state so the desktop
   rail and mobile panel share one nav list (single source of truth).       */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { ComponentType, SVGProps } from "react";
import {
  Bell, Book, Clock, Coins, Gift, Globe, Heart, Layout, Shield, Star, Wallet, Zap,
} from "@/components/icon";

const AC_NAV: { href: string; label: string; icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { href: "/account", label: "Overview", icon: Layout },
  { href: "/account/orders", label: "Orders", icon: Clock },
  { href: "/account/player-book", label: "Player book", icon: Book },
  { href: "/account/wallet", label: "Wallet", icon: Wallet },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/security", label: "Security", icon: Shield },
  { href: "/account/connections", label: "Connections", icon: Globe },
  { href: "/account/notifications", label: "Notifications", icon: Bell },
  { href: "/account/rewards", label: "Rewards", icon: Star },
  { href: "/account/referrals", label: "Referrals", icon: Zap },
  { href: "/account/cashback", label: "Cashback", icon: Coins },
  { href: "/account/gifts", label: "Gifts", icon: Gift },
];

function isActive(pathname: string, href: string) {
  if (href === "/account") return pathname === "/account";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AcSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div>
      {/* Mobile disclosure toggle (44px target) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="ac-nav"
        className="flex w-full cursor-pointer items-center justify-between rounded-tile-md border border-line bg-card px-4 py-3 text-sm font-semibold text-ink shadow-tile transition-colors hover:bg-card-muted lg:hidden"
      >
        Account menu
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`size-4 transition-transform duration-200 ease-expo ${open ? "rotate-180" : ""}`}>
          <path d="M12 5v14m-6-6 6 6 6-6" />
        </svg>
      </button>

      <nav
        id="ac-nav"
        aria-label="Account"
        className={`${open ? "block" : "hidden"} mt-2 lg:mt-0 lg:block`}
      >
        <ul className="flex flex-col gap-1 rounded-tile bg-card p-2 shadow-tile">
          {AC_NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-tile-md px-3 text-sm font-medium transition-colors duration-150 ease-expo ${
                    active
                      ? "bg-accent-soft text-accent"
                      : "text-ink-soft hover:bg-card-muted hover:text-ink"
                  }`}
                >
                  <Icon className="size-4 shrink-0" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 px-2 text-2xs leading-relaxed text-ink-faint">
          Demo account — surfaces are Phase 0 shells wired for the Phase 1 auth layer.
        </p>
      </nav>
    </div>
  );
}

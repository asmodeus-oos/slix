/* PAGE-147 done — /admin/marketing/affiliates */

import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { AgAffiliatePayouts } from "@/components/admin-growth/AgAffiliatePayouts";

export const metadata = { title: "Affiliate payouts — Slix" };

export default function AffiliatesPage() {
  return (
    <AdminShell
      title="Affiliate payouts"
      subtitle="Referral partners, per-game commission tiers and the monthly payout approval queue"
      actions={
        <Link
          href="/admin/marketing/coupons"
          className="cursor-pointer rounded-pill bg-card px-4 py-2 text-xs font-semibold text-ink-soft transition-colors hover:shadow-tile"
        >
          Coupon engine
        </Link>
      }
    >
      <AgAffiliatePayouts />
    </AdminShell>
  );
}

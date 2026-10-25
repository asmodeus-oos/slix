/* PAGE-146 done — /admin/marketing/coupons */

import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { AgCouponEngine } from "@/components/admin-growth/AgCouponEngine";

export const metadata = { title: "Coupon engine — Slix" };

export default function CouponEnginePage() {
  return (
    <AdminShell
      title="Coupon engine"
      subtitle="Discount codes, stacking rules and batch code generation over the gaming catalog"
      actions={
        <Link
          href="/admin/marketing/affiliates"
          className="cursor-pointer rounded-pill bg-card px-4 py-2 text-xs font-semibold text-ink-soft transition-colors hover:shadow-tile"
        >
          Affiliate payouts
        </Link>
      }
    >
      <AgCouponEngine />
    </AdminShell>
  );
}

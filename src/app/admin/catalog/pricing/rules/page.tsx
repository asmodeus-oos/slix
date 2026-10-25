/* PAGE-098 done — /admin/catalog/pricing/rules */

import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { AcRules } from "@/components/admin-catalog/AcRules";
import { acPricingBoard } from "@/components/admin-catalog/ac-reads";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = { title: "Pricing rules" };

async function RulesBody() {
  const { rules, flashDeals } = await acPricingBoard();
  return <AcRules rules={rules} deals={flashDeals} />;
}

export default function AdminPricingRulesPage() {
  return (
    <AdminShell
      title="Pricing rules"
      subtitle="Cost guards, parity sweeps, flash deals and FX re-rating — plus the deal board"
    >
      <Suspense fallback={<Skeleton className="h-96" />}>
        <RulesBody />
      </Suspense>
    </AdminShell>
  );
}

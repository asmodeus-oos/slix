/* PAGE-099 done — /admin/catalog/pricing/regions */

import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { AcRegions } from "@/components/admin-catalog/AcRegions";
import { acDenominationMatrix } from "@/components/admin-catalog/ac-reads";
import { AC_REGIONS, acRegionPrice } from "@/components/admin-catalog/admin-data";
import { AcDenseTable } from "@/components/admin-catalog/AcUi";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = { title: "Region pricing" };

function RegionSummary() {
  return (
    <AcDenseTable label="Region settings" minWidth="640px" head={["Region", "Currency", "Rate for 1 USD", "PPP index", "Price at $1 retail"]}>
      {AC_REGIONS.map((r) => (
        <tr key={r.code}>
          <th scope="row" className="px-4 py-3 text-start font-semibold text-ink">
            {r.label} <span className="text-2xs font-medium text-ink-faint">{r.code}</span>
          </th>
          <td className="px-4 py-3 text-ink-soft">{r.currency}</td>
          <td className="px-4 py-3 text-ink-soft">{r.fxRate.toLocaleString("en-US")}</td>
          <td className="px-4 py-3 text-ink-soft">{r.ppp.toFixed(2)}</td>
          <td className="px-4 py-3 font-semibold text-ink">{acRegionPrice(100, r)}</td>
        </tr>
      ))}
    </AcDenseTable>
  );
}

async function RegionsBody() {
  const rows = await acDenominationMatrix();
  return (
    <div className="space-y-4">
      <RegionSummary />
      <AcRegions rows={rows} regions={AC_REGIONS} />
    </div>
  );
}

export default function AdminPricingRegionsPage() {
  return (
    <AdminShell
      title="Region pricing"
      subtitle="PPP-indexed price sheets per region — manually pinned overrides ring accent"
    >
      <Suspense fallback={<Skeleton className="h-96" />}>
        <RegionsBody />
      </Suspense>
    </AdminShell>
  );
}

/* PAGE-096 done — /admin/catalog/denominations */

import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { AcDenomsTable } from "@/components/admin-catalog/AcDenomsTable";
import { acDenominationMatrix } from "@/components/admin-catalog/ac-reads";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = { title: "Denominations" };

async function DenomsBody() {
  const rows = await acDenominationMatrix();
  return <AcDenomsTable rows={rows} />;
}

export default function AdminDenominationsPage() {
  return (
    <AdminShell
      title="Denominations"
      subtitle="Every SKU with wholesale cost, retail, margin gate and stock state"
    >
      <Suspense fallback={<Skeleton className="h-96" />}>
        <DenomsBody />
      </Suspense>
    </AdminShell>
  );
}

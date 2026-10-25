/* PAGE-101a done — /admin/catalog/supplier-routes */

import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { AcSupplierRoutes } from "@/components/admin-catalog/AcSupplierRoutes";
import { acRouteBoard } from "@/components/admin-catalog/ac-reads";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = { title: "Supplier routes" };

async function RoutesBody() {
  const routes = await acRouteBoard();
  return <AcSupplierRoutes routes={routes} />;
}

export default function AdminSupplierRoutesPage() {
  return (
    <AdminShell
      title="Supplier routes"
      subtitle="Failover waterfall order and circuit-breaker state per delivery route"
    >
      <Suspense fallback={<Skeleton className="h-96" />}>
        <RoutesBody />
      </Suspense>
    </AdminShell>
  );
}

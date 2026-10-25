/* PAGE-094 done — /admin/catalog/games/[id]/edit */

import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { AcGameEdit } from "@/components/admin-catalog/AcGameEdit";
import { acGameRow, acDenominationMatrix, acRouteBoard } from "@/components/admin-catalog/ac-reads";
import { AC_GAMES } from "@/components/admin-catalog/admin-data";
import { Skeleton } from "@/components/ui/skeleton";

/* All demo game rows are enumerable offline — the build prerenders every
   edit route; unknown ids stream on demand behind the Suspense gate.    */
export function generateStaticParams() {
  return AC_GAMES.map((g) => ({ id: g.id }));
}

export default function AdminGameEditPage(props: PageProps<"/admin/catalog/games/[id]/edit">) {
  return (
    <AdminShell title="Edit game" subtitle="Server-side configuration, pricing snapshot and danger zone">
      <Suspense fallback={<Skeleton className="h-96" />}>
        <GameEditGate params={props.params} />
      </Suspense>
    </AdminShell>
  );
}

async function GameEditGate({ params }: { params: PageProps<"/admin/catalog/games/[id]/edit">["params"] }) {
  const { id } = await params;
  return <GameEditBody id={id} />;
}

async function GameEditBody({ id }: { id: string }) {
  const row = await acGameRow(id);
  if (!row) notFound();
  const [denoms, routes] = await Promise.all([acDenominationMatrix(), acRouteBoard()]);

  return (
    <AcGameEdit
      row={row}
      routes={routes.map((r) => r.name)}
      SkuRows={denoms
        .filter((d) => d.gameId === row.id)
        .map((d) => ({ id: d.id, sku: d.sku, label: d.label, retailCents: d.retailCents, stock: d.stock }))}
    />
  );
}

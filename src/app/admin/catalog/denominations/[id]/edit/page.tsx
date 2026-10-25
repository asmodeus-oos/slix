/* PAGE-097 done — /admin/catalog/denominations/[id]/edit */

import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { AcDenomEdit } from "@/components/admin-catalog/AcDenomEdit";
import { acDenominationRow } from "@/components/admin-catalog/ac-reads";
import { acDenominationTwins, AC_DENOMINATIONS } from "@/components/admin-catalog/admin-data";
import { Skeleton } from "@/components/ui/skeleton";

/* Every demo SKU row is enumerable offline — build prerenders all edit
   routes; unknown ids stream on demand behind the Suspense gate.        */
export function generateStaticParams() {
  return AC_DENOMINATIONS.map((d) => ({ id: d.id }));
}

export default function AdminDenominationEditPage(
  props: PageProps<"/admin/catalog/denominations/[id]/edit">,
) {
  return (
    <AdminShell
      title="Denomination editor"
      subtitle="Pricing calculator and twin-SKU application for a single SKU"
    >
      <Suspense fallback={<Skeleton className="h-80" />}>
        <DenomEditGate params={props.params} />
      </Suspense>
    </AdminShell>
  );
}

async function DenomEditGate({ params }: { params: PageProps<"/admin/catalog/denominations/[id]/edit">["params"] }) {
  const { id } = await params;
  return <DenomEditBody id={id} />;
}

async function DenomEditBody({ id }: { id: string }) {
  const row = await acDenominationRow(id);
  if (!row) notFound();
  return <AcDenomEdit row={row} twins={acDenominationTwins(row)} />;
}

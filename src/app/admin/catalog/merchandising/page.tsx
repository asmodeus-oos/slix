/* PAGE-101b done — /admin/catalog/merchandising */

import { AdminShell } from "@/components/admin/admin-shell";
import { AcMerch } from "@/components/admin-catalog/AcMerch";
import { AC_HERO_SLOTS, AC_MERCH_SLOTS } from "@/components/admin-catalog/admin-data";

export const metadata = { title: "Merchandising" };

export default function AdminMerchandisingPage() {
  return (
    <AdminShell
      title="Merchandising"
      subtitle="Hero banner slots, product-rail ordering and a live storefront preview"
    >
      <AcMerch heroSlots={AC_HERO_SLOTS} productSlots={AC_MERCH_SLOTS} />
    </AdminShell>
  );
}

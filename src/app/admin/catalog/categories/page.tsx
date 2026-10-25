/* PAGE-091 done — /admin/catalog/categories */

import { AdminShell } from "@/components/admin/admin-shell";
import { AcCategories } from "@/components/admin-catalog/AcCategories";
import { AC_CATEGORIES } from "@/components/admin-catalog/admin-data";

export const metadata = { title: "Categories" };

export default function AdminCategoriesPage() {
  return (
    <AdminShell
      title="Categories"
      subtitle="Storefront taxonomy, sort order, promo badges and per-locale labels"
    >
      <AcCategories rows={AC_CATEGORIES} />
    </AdminShell>
  );
}

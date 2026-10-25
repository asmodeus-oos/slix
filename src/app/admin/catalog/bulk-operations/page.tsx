/* PAGE-100 done — /admin/catalog/bulk-operations */

import { AdminShell } from "@/components/admin/admin-shell";
import { AcBulk } from "@/components/admin-catalog/AcBulk";
import { AC_BULK_COLUMNS, AC_BULK_FILE, AC_BULK_PREVIEW } from "@/components/admin-catalog/admin-data";

export const metadata = { title: "Bulk operations" };

export default function AdminBulkOperationsPage() {
  return (
    <AdminShell
      title="Bulk operations"
      subtitle="Spreadsheet-driven price and stock edits — validate first, import clean rows only"
    >
      <AcBulk columns={AC_BULK_COLUMNS} fileName={AC_BULK_FILE} preview={AC_BULK_PREVIEW} />
    </AdminShell>
  );
}

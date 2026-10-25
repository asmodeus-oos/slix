/* PAGE-093 done — /admin/catalog/games/new */

import { AdminShell } from "@/components/admin/admin-shell";
import { AcGameNew } from "@/components/admin-catalog/AcGameNew";

export const metadata = { title: "New game" };

export default function AdminGameNewPage() {
  return (
    <AdminShell
      title="New game"
      subtitle="Five-step draft wizard — nothing goes live until SKUs are priced"
    >
      <AcGameNew />
    </AdminShell>
  );
}

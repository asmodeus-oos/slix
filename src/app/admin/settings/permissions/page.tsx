/* PAGE-151 done — /admin/settings/permissions */

import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { AgPermissionMatrix } from "@/components/admin-growth/AgPermissionMatrix";

export const metadata = { title: "Permissions matrix — Slix" };

export default function PermissionsPage() {
  return (
    <AdminShell
      title="Permissions matrix"
      subtitle="Fine-grained RBAC grants per role — high-risk keys tinted and save-guarded"
      actions={
        <Link
          href="/admin/settings/team"
          className="cursor-pointer rounded-pill bg-card px-4 py-2 text-xs font-semibold text-ink-soft transition-colors hover:shadow-tile"
        >
          Team directory
        </Link>
      }
    >
      <AgPermissionMatrix />
    </AdminShell>
  );
}

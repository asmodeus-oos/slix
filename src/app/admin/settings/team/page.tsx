/* PAGE-150 done — /admin/settings/team */

import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { AgTeamDirectory } from "@/components/admin-growth/AgTeamDirectory";

export const metadata = { title: "Team directory — Slix" };

export default function TeamDirectoryPage() {
  return (
    <AdminShell
      title="Team directory"
      subtitle="Admin staff roster, role assignments and hardware-key enrollment status"
      actions={
        <Link
          href="/admin/settings/permissions"
          className="cursor-pointer rounded-pill bg-card px-4 py-2 text-xs font-semibold text-ink-soft transition-colors hover:shadow-tile"
        >
          Permissions matrix
        </Link>
      }
    >
      <AgTeamDirectory />
    </AdminShell>
  );
}

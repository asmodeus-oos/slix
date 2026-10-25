/* PAGE-092 done — /admin/catalog/games */

import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { AcGamesTable } from "@/components/admin-catalog/AcGamesTable";
import { acGamesDirectory } from "@/components/admin-catalog/ac-reads";
import { Skeleton } from "@/components/ui/skeleton";
import { ButtonLink } from "@/components/ui/button";

export const metadata = { title: "Games" };

async function GamesBody() {
  const rows = await acGamesDirectory();
  return <AcGamesTable rows={rows} />;
}

export default function AdminGamesPage() {
  return (
    <AdminShell
      title="Games"
      subtitle="Directory of every top-up game: status, supplier route and health"
      actions={<ButtonLink href="/admin/catalog/games/new" size="sm">New game</ButtonLink>}
    >
      <Suspense fallback={<Skeleton className="h-96" />}>
        <GamesBody />
      </Suspense>
    </AdminShell>
  );
}

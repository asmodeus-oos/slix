/* PAGE-152 done — /admin/system/telemetry */

import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { AgTelemetryBoard } from "@/components/admin-growth/AgTelemetryBoard";

export const metadata = { title: "Telemetry — Slix" };

export default function TelemetryPage() {
  return (
    <AdminShell
      title="Telemetry"
      subtitle="Job queue heartbeats, incident timeline and platform health counters"
      actions={
        <Link
          href="/admin/fraud"
          className="cursor-pointer rounded-pill bg-card px-4 py-2 text-xs font-semibold text-ink-soft transition-colors hover:shadow-tile"
        >
          Fraud command center
        </Link>
      }
    >
      <AgTelemetryBoard />
    </AdminShell>
  );
}

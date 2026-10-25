/* PAGE-105 done — /admin/inventory/vault/quarantine */

import { Shield } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { QUARANTINE_CODES } from "@/components/admin-ops/admin-data";
import { QuarantineList } from "./quarantine-list";

export const metadata = { title: "Quarantine bay" };

export default function AdminQuarantinePage() {
  return (
    <AdminShell
      title="Quarantine bay"
      subtitle="Held codes awaiting release, recall-burn or destroy — every exit is audited."
      actions={<Badge tone="warn">{QUARANTINE_CODES.length} codes held</Badge>}
    >
      <QuarantineList rows={QUARANTINE_CODES} />

      <div className="mt-4 rounded-tile bg-card-muted p-4 text-[13px] text-ink-soft">
        <p className="mb-1 flex items-center gap-2 font-semibold text-ink">
          <Shield className="size-4 text-warn" aria-hidden /> Release vs destroy policy
        </p>
        <p>
          <strong className="text-ink">Release</strong> first re-verifies the code against the supplier recall
          list and appends <code className="font-mono text-2xs">quarantine.release</code> to the audit chain.{" "}
          <strong className="text-ink">Destroy</strong> burns the envelope irreversibly and appends{" "}
          <code className="font-mono text-2xs">quarantine.destroy</code> — the blind index stays forever, the
          payload key is shredded.
        </p>
      </div>
    </AdminShell>
  );
}

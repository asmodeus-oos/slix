/* PAGE-104 done — /admin/inventory/vault/audit */

import { Book } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { VAULT_AUDIT } from "@/components/admin-ops/admin-data";
import { VaultAuditFilters } from "./audit-filters";

export const metadata = { title: "Vault audit log" };

export default function AdminVaultAuditPage() {
  return (
    <AdminShell
      title="Vault audit log"
      subtitle="Append-only audit chain — every reveal, seal, rollback and manual trip."
      actions={
        <>
          <Badge tone="ok">chain verified</Badge>
          <Badge tone="neutral">{VAULT_AUDIT.length} events in window</Badge>
        </>
      }
    >
      <VaultAuditFilters rows={VAULT_AUDIT} />

      <div className="mt-4 flex items-start gap-2 rounded-tile bg-card-muted p-4 text-[13px] text-ink-soft">
        <Book className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
        <p>
          Each row pins a truncated HMAC blind-index preview (<code className="font-mono text-2xs">code_hmac</code>,
          16/64 hex chars) — enough to correlate rows across services without ever exposing the payload. Nightly
          key-rotation spot checks walk the chain in constant time.
        </p>
      </div>
    </AdminShell>
  );
}

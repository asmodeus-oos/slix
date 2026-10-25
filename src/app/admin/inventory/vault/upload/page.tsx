/* PAGE-103 done — /admin/inventory/vault/upload */

import { ShieldCheck } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { VaultUploadParse } from "./upload-parse";

export const metadata = { title: "Vault batch upload" };

export default function AdminVaultUploadPage() {
  return (
    <AdminShell
      title="Vault batch upload"
      subtitle="Paste a supplier CSV — serials are masked client-side and sealed server-side on commit."
      actions={
        <>
          <Badge tone="accent">MFA verified</Badge>
          <Badge tone="neutral">key k3 · AES-256-GCM</Badge>
        </>
      }
    >
      <VaultUploadParse />

      <div className="mt-4 rounded-tile bg-card-muted p-4 text-[13px] text-ink-soft">
        <p className="mb-1 flex items-center gap-2 font-semibold text-ink">
          <ShieldCheck className="size-4 text-ok" aria-hidden /> Encryption verification
        </p>
        <p>
          Preview digests shown here are a client-side hash for column alignment only — the commit pipeline
          recomputes the HMAC blind index (code_hmac) under the rotating vault key, seals payloads with
          AES-256-GCM, and appends a <code className="font-mono text-2xs">vault.import.commit</code> audit event.
          Raw secrets are never echoed to the browser, logs, or telemetry.
        </p>
      </div>
    </AdminShell>
  );
}

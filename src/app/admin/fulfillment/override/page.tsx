/* PAGE-115 done — /admin/fulfillment/override */

import { Check } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { OVERRIDE_CANDIDATES, OVERRIDE_ROUTES } from "@/components/admin-ops/admin-data";
import { OverrideForm } from "./override-form";

export const metadata = { title: "Manual override" };

export default function AdminOverridePage() {
  return (
    <AdminShell
      title="Manual override"
      subtitle="Re-dispatch a stuck item to a staff-chosen supplier route — audited, idempotent."
      actions={
        <>
          <Badge tone="accent">OVERRIDE_OPERATOR</Badge>
          <Badge tone="neutral">{OVERRIDE_CANDIDATES.length} candidates</Badge>
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <OverrideForm
            candidates={OVERRIDE_CANDIDATES}
            routes={OVERRIDE_ROUTES}
          />
        </div>
        <div className="space-y-3 lg:col-span-5">
          <div className="rounded-tile bg-card p-5 shadow-tile">
            <h2 className="mb-2 text-sm font-semibold text-ink">Idempotency guarantee</h2>
            <p className="text-[13px] text-ink-soft">
              The dispatch key is the <strong className="text-ink">item_number</strong> itself — the upstream
              dedupe window (30 min on Codashop, order_id on UniPin) means a double click can never result in
              a double top-up. Route changes re-price fees before commit.
            </p>
          </div>
          <div className="rounded-tile bg-sage p-5 text-[13px] text-ink-soft">
            <p className="mb-1 flex items-center gap-2 font-semibold text-ink">
              <Check className="size-4 text-ok" aria-hidden /> Dry-run before dispatch
            </p>
            <p>
              Dry-run validates player_id format, route health and float availability, then shows the exact
              payload the worker will send. Nothing ships until you press Dispatch.
            </p>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

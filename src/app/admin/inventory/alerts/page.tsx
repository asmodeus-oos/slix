/* PAGE-110 done — /admin/inventory/alerts */

import { Bell } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { ALERT_RULES } from "@/components/admin-ops/admin-data";
import { AlertRulesTable } from "./alert-rules";

export const metadata = { title: "Stock alert rules" };

export default function AdminAlertsPage() {
  const enabled = ALERT_RULES.filter((r) => r.enabled).length;
  return (
    <AdminShell
      title="Stock alert rules"
      subtitle="Threshold watch per SKU — webhook fan-out to Discord, Slack, e-mail."
      actions={
        <>
          <Badge tone="ok">{enabled} enabled</Badge>
          <Badge tone="neutral">{ALERT_RULES.length} total</Badge>
        </>
      }
    >
      <AlertRulesTable rows={ALERT_RULES} />

      <div className="mt-4 flex items-start gap-2 rounded-tile bg-card-muted p-4 text-[13px] text-ink-soft">
        <Bell className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
        <p>
          Test-fire sends a dry webhook with a synthetic stock body to the rule&apos;s channel — it never mutates
          vault counters. Channel webhooks are rate-limited to 4/min per rule to survive blast-radius storms.
        </p>
      </div>
    </AdminShell>
  );
}

/* PAGE-119 done — /admin/orders/fraud-review */

import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { FRAUD_QUEUE } from "@/components/admin-ops/admin-data";
import { FraudQueue } from "./fraud-queue";

export const metadata = { title: "Fraud review" };

export default function AdminFraudReviewPage() {
  const review = FRAUD_QUEUE.filter((c) => c.verdict === "review").length;
  return (
    <AdminShell
      title="Fraud review"
      subtitle="Tiered verdict queue — release reserved codes or freeze them outright."
      actions={
        <>
          <Badge tone="warn">{review} review</Badge>
          <Badge tone="neutral">{FRAUD_QUEUE.length} cases</Badge>
        </>
      }
    >
      <FraudQueue cases={FRAUD_QUEUE} />
    </AdminShell>
  );
}

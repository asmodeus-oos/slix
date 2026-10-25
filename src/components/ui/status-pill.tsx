import { Badge } from "./badge";

/* StatusPill — maps order/fulfillment states to Badge tones.
   Used on order status, admin queues, dispute trackers. */

const statuses: Record<string, { label: string; tone: "neutral" | "accent" | "ok" | "warn" | "danger" }> = {
  pending: { label: "Pending payment", tone: "neutral" },
  awaiting_payment: { label: "Awaiting payment", tone: "neutral" },
  paid: { label: "Paid", tone: "accent" },
  processing: { label: "Processing", tone: "accent" },
  delivering: { label: "Delivering", tone: "accent" },
  delivered: { label: "Delivered", tone: "ok" },
  completed: { label: "Completed", tone: "ok" },
  under_review: { label: "Under review", tone: "warn" },
  flagged: { label: "Flagged", tone: "warn" },
  failed: { label: "Failed", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "danger" },
  refunded: { label: "Refunded", tone: "neutral" },
  expired: { label: "Expired", tone: "danger" },
};

export function StatusPill({ status, className = "" }: { status: string; className?: string }) {
  const s = statuses[status] ?? { label: status.replace(/_/g, " "), tone: "neutral" as const };
  return (
    <Badge tone={s.tone} className={className}>
      {s.label}
    </Badge>
  );
}

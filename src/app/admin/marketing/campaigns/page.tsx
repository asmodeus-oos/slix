/* PAGE-145 done — /admin/marketing/campaigns */

import Link from "next/link";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { AgCampaignBuilder } from "@/components/admin-growth/AgCampaignBuilder";
import type { CampaignState } from "@/components/admin-growth/ag-demo";
import { CAMPAIGNS, campaignState } from "@/components/admin-growth/ag-demo";

/* PAGE-145 — campaign builder with a server-side status filter.
   The ?status= tab is applied against the fixed NOW from ag-demo
   (deterministic demo data — never Date.now()) before the client
   island renders, so the URL keeps the view shareable. The awaited
   searchParams read sits behind Suspense so the shell prerenders
   without blocking.                                                   */

type StatusFilter = "all" | CampaignState;

const FILTERS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "All campaigns" },
  { key: "running", label: "Running" },
  { key: "scheduled", label: "Scheduled" },
  { key: "ended", label: "Ended" },
];

export const metadata = { title: "Campaign builder — Slix" };

export default function CampaignBuilderPage(props: PageProps<"/admin/marketing/campaigns">) {
  return (
    <AdminShell
      title="Campaign builder"
      subtitle="Scheduled price windows, per-game discount ladders and live countdowns"
      actions={
        <Link
          href="/admin/marketing/coupons"
          className="cursor-pointer rounded-pill bg-card px-4 py-2 text-xs font-semibold text-ink-soft transition-colors hover:shadow-tile"
        >
          Coupon engine
        </Link>
      }
    >
      <Suspense fallback={<div className="min-h-72 rounded-tile bg-card-muted" aria-hidden />}>
        <CampaignGallery searchParams={props.searchParams} />
      </Suspense>
    </AdminShell>
  );
}

async function CampaignGallery({
  searchParams,
}: {
  searchParams: PageProps<"/admin/marketing/campaigns">["searchParams"];
}) {
  const sp = await searchParams;

  const active: StatusFilter = FILTERS.some((f) => f.key === sp.status)
    ? (sp.status as StatusFilter)
    : "all";

  const campaigns =
    active === "all"
      ? CAMPAIGNS
      : CAMPAIGNS.filter((c) => campaignState(c.startsAt, c.endsAt) === active);

  const counts = FILTERS.map((f) => ({
    ...f,
    count:
      f.key === "all"
        ? CAMPAIGNS.length
        : CAMPAIGNS.filter((c) => campaignState(c.startsAt, c.endsAt) === f.key).length,
  }));

  return (
    <AdminShell
      title="Campaign builder"
      subtitle="Scheduled price windows, per-game discount ladders and live countdowns"
      actions={
        <Link
          href="/admin/marketing/coupons"
          className="cursor-pointer rounded-pill bg-card px-4 py-2 text-xs font-semibold text-ink-soft transition-colors hover:shadow-tile"
        >
          Coupon engine
        </Link>
      }
    >
      <nav aria-label="Campaign status filter" className="mb-4 flex flex-wrap gap-2">
        {counts.map((f) => (
          <Link
            key={f.key}
            href={f.key === "all" ? "/admin/marketing/campaigns" : `/admin/marketing/campaigns?status=${f.key}`}
            aria-current={active === f.key ? "page" : undefined}
            className={`cursor-pointer rounded-pill px-4 py-2 text-xs font-semibold transition-colors ${
              active === f.key ? "bg-accent text-canvas" : "bg-card text-ink-soft hover:shadow-tile"
            }`}
          >
            {f.label}
            <span className="tnum ms-2 opacity-75">{f.count}</span>
          </Link>
        ))}
      </nav>

      <AgCampaignBuilder campaigns={campaigns} />
    </AdminShell>
  );
}

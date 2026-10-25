/* PAGE-018 done — /status platform status & API telemetry */

import { Suspense } from "react";
import Link from "next/link";
import { SfPageHero } from "@/components/storefront/SfPageHero";
import { SfGridSkeleton } from "@/components/storefront/SfGridSkeleton";
import { Tile } from "@/components/ui/tile";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import {
  getStatusBoard,
  uptimeOf,
  type ServiceState,
  type StatusService,
  type Incident,
} from "@/lib/storefront-cache";
import { ShieldCheck, Zap, Globe } from "@/components/icon";

export const metadata = { title: "Platform status" };

/* Badge tones are never color-only: each state label carries its own word. */
const SERVICE_TONE: Record<ServiceState, "ok" | "warn" | "danger" | "neutral"> = {
  operational: "ok",
  degraded: "warn",
  maintenance: "neutral",
  outage: "danger",
};
const INCIDENT_TONE: Record<Incident["status"], "ok" | "warn" | "danger"> = {
  resolved: "ok",
  monitoring: "warn",
  investigating: "danger",
};

const BOARDS = ["Gateway", "Vault", "Payments", "Platform"] as const;

/* One grouped board is better than four mini-tables for glanceability:
   rows stay aligned on min-w-md and the scroll region stays keyboard-usable. */
function ServiceRow({ s }: { s: StatusService }) {
  const uptimePct = uptimeOf(s.service);
  return (
    <tr className="border-line border-t">
      <td className="px-4 py-3 align-top">
        <p className="font-medium text-ink">{s.service}</p>
        <p className="text-2xs text-ink-faint">{s.note}</p>
      </td>
      <td className="px-4 py-3 align-top">
        <Badge tone={SERVICE_TONE[s.state]}>{s.state}</Badge>
      </td>
      <td className="tnum px-4 py-3 align-top text-sm whitespace-nowrap text-ink-soft">
        {s.latency}
      </td>
      <td className="px-4 py-3 align-top">
        <div className="flex items-center gap-2.5">
          <div
            role="progressbar"
            aria-valuenow={uptimePct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`30-day uptime for ${s.service}`}
            className="h-2 hidden w-24 overflow-hidden rounded-pill bg-card-muted sm:block"
          >
            <div
              className={`h-full rounded-pill ${uptimePct >= 99.9 ? "bg-ok" : "bg-warn"}`}
              style={{ width: `${uptimePct}%` }}
            />
          </div>
          <span className="tnum text-2xs text-ink-soft">{uptimePct}% 30-day</span>
        </div>
      </td>
    </tr>
  );
}

function IncidentRow({ incident }: { incident: Incident }) {
  return (
    <li className="flex flex-col gap-2 border-line border-b py-4 last:border-b-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium text-ink">{incident.title}</p>
        <span className="flex items-center gap-2">
          <span className="tnum text-2xs text-ink-faint">{incident.date}</span>
          <Badge tone={INCIDENT_TONE[incident.status]}>{incident.status}</Badge>
        </span>
      </div>
      <p className="text-sm leading-relaxed text-ink-soft">{incident.summary}</p>
    </li>
  );
}

async function StatusBody() {
  const { services, incidents } = await getStatusBoard();

  if (services.length === 0) {
    return (
      <EmptyState
        icon={<ShieldCheck className="size-8" aria-hidden />}
        title="No telemetry published yet"
        body="The first gateway probes haven't reported. Orders already placed continue to fulfill through the escrow pipeline."
      />
    );
  }

  const degraded = services.filter((s) => s.state === "degraded" || s.state === "outage").length;
  const maintenance = services.filter((s) => s.state === "maintenance").length;
  const allClear = degraded === 0 && maintenance === 0;

  return (
    <>
      {/* Overall health banner */}
      <Tile
        tint={allClear ? "sage" : degraded > 0 ? "blush" : "butter"}
        className="p-6 md:p-7"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              {allClear
                ? "All systems operational"
                : degraded > 0
                  ? `${degraded} ${degraded === 1 ? "service" : "services"} under watch`
                  : "Maintenance windows in progress"}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              {allClear
                ? "Every gateway, vault and payment rail is inside its exact-delivery target. Median fulfillment across the catalog stays under one minute."
                : degraded > 0
                  ? "Orders continue to fulfill everywhere — degraded gateways are honored by the SLA shield: 2× delivery target or the order fee is refunded."
                  : "A vault tier is restocking between batches. Other denominations on the same board are unaffected; orders route around held stock."}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Badge tone="ok">{services.filter((s) => s.state === "operational").length} operational</Badge>
            {degraded > 0 && <Badge tone={degraded > 1 ? "danger" : "warn"}>{degraded} watch</Badge>}
            {maintenance > 0 && <Badge tone="warn">{maintenance} maintenance</Badge>}
          </div>
        </div>
      </Tile>

      {/* Grouped service board */}
      <div className="space-y-6">
        {BOARDS.map((board) => {
          const rows = services.filter((s) => s.board === board);
          if (rows.length === 0) return null;
          return (
            <section key={board} aria-labelledby={`board-${board.toLowerCase()}`}>
              <h3
                id={`board-${board.toLowerCase()}`}
                className="mb-2 font-display text-lg font-bold text-ink"
              >
                {board}
              </h3>
              <div
                tabIndex={0}
                role="region"
                aria-label={`${board} service board`}
                className="overflow-x-auto rounded-tile bg-card border-line border shadow-tile focus-visible:ring-accent focus-visible:ring-2 focus-visible:outline-none"
              >
                <table className="min-w-md w-full text-left text-sm">
                  <caption className="sr-only">{board} services with state, latency and 30-day uptime</caption>
                  <thead>
                    <tr className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">
                      <th scope="col" className="px-4 py-3">Service</th>
                      <th scope="col" className="px-4 py-3">State</th>
                      <th scope="col" className="px-4 py-3">Latency</th>
                      <th scope="col" className="px-4 py-3">30-day uptime</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((s) => (
                      <ServiceRow key={s.service} s={s} />
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>

      {/* Incidents log */}
      <Tile tint="card" className="p-6 md:p-7">
        <h2 className="font-display text-lg font-bold text-ink">Recent incidents</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Every event is logged with a plain-language summary — no corporate silence, and
          post-mortems ship after resolution.
        </p>
        <ul className="mt-2">
          {incidents.map((inc) => (
            <IncidentRow key={inc.date + inc.title} incident={inc} />
          ))}
        </ul>
      </Tile>

      {/* Telemetry notes */}
      <Tile tint="sky" className="p-6 md:p-7">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-lg font-bold text-ink">About this board</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Uptime is measured per gateway over a rolling 30 days; latency figures are the
              payment-to-delivery medians from real orders. Escrow keeps every purchase safe while
              a rail degrades.{" "}
              <Link href="/how-it-works" className="font-semibold text-accent underline-offset-2 hover:underline">
                See the delivery pipeline
              </Link>
            </p>
          </div>
          <Badge tone="neutral" dot={false}>
            <Globe className="size-3.5" aria-hidden />
            Public API feed for partners
          </Badge>
        </div>
      </Tile>
    </>
  );
}

export default function StatusPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <SfPageHero
        eyebrow="Live telemetry"
        badge={{ tone: "ok", label: "Refreshed continuously" }}
        tint="sky"
        title="Real-time gateway uptime &amp; delivery speed"
        intro="Exact-delivery targets per rail, honest latency numbers, and a full incident log — so you always know both what works and what we're fixing before you pay."
      >
        <p className="mt-5 flex items-center gap-2 text-sm font-medium text-ink-soft">
          <Zap className="size-4 text-accent" aria-hidden />
          e.g. “PUBG Mobile API: Operational — avg 12s delivery today”
        </p>
      </SfPageHero>

      <div className="mt-6 space-y-6">
        <Suspense fallback={<SfGridSkeleton count={4} cardClass="h-40" />}>
          <StatusBody />
        </Suspense>
      </div>
    </div>
  );
}

/* PAGE-082 done — /support/csat/[ticketId] (CSAT survey) */

import Link from "next/link";
import { notFound } from "next/navigation";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { SpCsatForm } from "@/components/support/csat-form";
import { Star, Ticket } from "@/components/icon";

export const metadata = {
  title: "Rate your support",
  description: "Post-resolution satisfaction survey — stars, agent helpfulness, resolution speed.",
};

export async function generateStaticParams() {
  return [{ ticketId: "SP-1042" }];
}

const PARAM_RE = /^SP-\d{4,6}$/i;

export default async function CsatisfactionPage(props: PageProps<"/support/csat/[ticketId]">) {
  const { ticketId } = await props.params;
  const resolved = ticketId.toUpperCase();
  if (!PARAM_RE.test(resolved)) notFound();

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        <Tile tint="card" className="bento-in p-7 md:col-span-8 md:p-9" style={{ "--i": 0 } as React.CSSProperties}>
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-2xs text-ink-faint">
            <Link href="/support" className="cursor-pointer font-semibold text-accent hover:underline">
              Help center
            </Link>
            <span aria-hidden>/</span>
            <span className="tnum">Survey for ticket {resolved}</span>
          </nav>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
            How did we do on ticket{" "}
            <span className="tnum text-accent">{resolved}</span>?
          </h1>
          <p className="mt-3 max-w-xl text-sm text-ink-soft">
            30 seconds. Your rating feeds agent coaching and the weekly queue review — nothing is
            shared outside the support team, ever.
          </p>
          <div className="mt-8">
            <SpCsatForm ticketId={resolved} />
          </div>
        </Tile>

        {/* Rail */}
        <div className="flex flex-col gap-3 md:col-span-4">
          <Tile tint="sage" className="bento-in p-6" style={{ "--i": 1 } as React.CSSProperties}>
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
              <Ticket className="size-4 text-ok" aria-hidden />
              Ticket recap
            </p>
            <dl className="flex flex-col gap-2 text-sm">
              {[
                ["Ticket", resolved],
                ["Handled by", "Rae · Slix Support"],
                ["Resolved", "Today, 14:21 UTC"],
                ["Outcome", "Manual resend · verified in-game"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-3 rounded-tile-md bg-card px-3.5 py-2.5">
                  <dt className="text-2xs font-semibold tracking-wide text-ink-faint uppercase">{k}</dt>
                  <dd className={`text-right font-medium text-ink ${k === "Ticket" || k === "Resolved" ? "tnum" : ""}`}>
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
            <Link
              href={`/support/tickets/${resolved}`}
              className="mt-3 inline-flex cursor-pointer text-xs font-semibold text-accent hover:underline"
            >
              Re-open the full thread
            </Link>
          </Tile>

          <Tile tint="butter" className="bento-in p-6" style={{ "--i": 2 } as React.CSSProperties}>
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
              <Star className="size-4 text-warn" aria-hidden />
              Team pulse
            </p>
            <p className="tnum font-display text-3xl font-bold text-ink">
              4.9<span className="text-base font-semibold text-ink-soft">/5</span>
            </p>
            <p className="mt-1 text-2xs text-ink-faint">
              12,480 private-session ratings this month · public review score separate.
            </p>
            <Badge tone="ok" className="mt-3">5% faster than last month</Badge>
          </Tile>
        </div>
      </div>
    </div>
  );
}

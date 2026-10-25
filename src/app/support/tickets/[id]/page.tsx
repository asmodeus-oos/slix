/* PAGE-075 done — /support/tickets/[id] (ticket conversation thread) */

import Link from "next/link";
import { notFound } from "next/navigation";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section";
import { SpTicketComposer } from "@/components/support/ticket-composer";
import { SpCopyChip } from "@/components/support/copy-chip";
import { SP_TICKET, openThreadFor } from "@/components/support/data";
import { Ticket, Star, Clock, ShieldCheck } from "@/components/icon";

export const metadata = {
  title: "Ticket thread",
  description: "Conversation thread between you and Slix support agents.",
};

export async function generateStaticParams() {
  return [{ id: "SP-1042" }];
}

const PARAM_RE = /^SP-\d{4,6}$/i;

export default async function TicketThreadPage(props: PageProps<"/support/tickets/[id]">) {
  const { id } = await props.params;
  const resolved = id.toUpperCase();
  if (!PARAM_RE.test(resolved)) notFound();

  const ticket = resolved === SP_TICKET.id ? SP_TICKET : openThreadFor(resolved);
  const isKnown = resolved === SP_TICKET.id;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      {/* Ticket header */}
      <Tile tint="card" className="bento-in p-7 md:p-8" style={{ "--i": 0 } as React.CSSProperties}>
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-2xs text-ink-faint">
          <Link href="/support" className="cursor-pointer font-semibold text-accent hover:underline">
            Help center
          </Link>
          <span aria-hidden>/</span>
          <span className="tnum">Ticket {resolved}</span>
        </nav>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="tnum font-display text-2xl font-bold tracking-tight text-ink md:text-3xl">
                {resolved}
              </h1>
              <Badge tone="ok">Resolved</Badge>
              {ticket.priority === "high" && <Badge tone="warn">High priority</Badge>}
            </div>
            <p className="mt-1 text-sm text-ink-soft">{ticket.subject}</p>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-2xs text-ink-faint">
              <span>Game: <span className="font-medium text-ink-soft">{ticket.game}</span></span>
              <span>Contact: <span className="tnum font-medium text-ink-soft">{ticket.orderNumber}</span></span>
              <span className="tnum">Opened {ticket.createdAt}</span>
            </p>
          </div>
          <p className="flex items-center gap-2 rounded-tile-md bg-card-muted px-4 py-3 text-xs text-ink-soft">
            <ShieldCheck className="size-4 text-ok" aria-hidden />
            Tokenized email link — no login required while this thread is open.
          </p>
        </div>
      </Tile>

      <div className="mt-4 grid gap-3 md:grid-cols-12 md:gap-4">
        {/* Thread */}
        <Tile tint="card" as="div" className="bento-in p-6 md:col-span-8 md:p-8" style={{ "--i": 1 } as React.CSSProperties}>
          <SectionHeader eyebrow="Conversation" title={<>Thread with <span className="text-accent">Slix Support</span></>} />
          <SpTicketComposer ticketId={resolved} initialMessages={ticket.messages} />
        </Tile>

        {/* Rail */}
        <div className="flex flex-col gap-3 md:col-span-4">
          {/* Status timeline */}
          <Tile tint="card" className="bento-in p-6" style={{ "--i": 2 } as React.CSSProperties}>
            <p className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink">
              <Clock className="size-4 text-accent" aria-hidden />
              Status timeline
            </p>
            <ol aria-label="Ticket status timeline" className="flex flex-col gap-3">
              {ticket.timeline.map((t, i) => (
                <li key={t.label} className="flex items-center gap-3">
                  <span aria-hidden className="relative flex flex-col items-center">
                    <span className={`size-3 rounded-pill ${t.at === "—" ? "bg-line" : "bg-ok"}`} />
                    {i < ticket.timeline.length - 1 && <span aria-hidden className="absolute top-3 h-8 w-px bg-line" />}
                  </span>
                  <div className="flex-1">
                    <Badge tone={t.tone} className="pointer-events-none">{t.label}</Badge>
                  </div>
                  <span className="tnum text-2xs text-ink-faint">{t.at}</span>
                </li>
              ))}
            </ol>
          </Tile>

          {/* Resolution clipboard */}
          {isKnown && (
            <Tile tint="sage" className="bento-in p-6" style={{ "--i": 3 } as React.CSSProperties}>
              <p className="mb-3 font-display text-base font-bold text-ink">Resolution clipboard</p>
              <p className="text-sm text-ink-soft">
                Manual resend by Rae, distributor receipt lodged, verified in-game at{" "}
                <span className="tnum text-ink">14:19</span>. Copy the recap to close your own notes.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <SpCopyChip value={resolved} label={`Copy ${resolved}`} />
                <SpCopyChip
                  value={`Ticket ${resolved} resolved — PUBG UC re-issued in-game at 14:19 UTC.`}
                  label="Copy summary"
                />
              </div>
              <ButtonLink href={`/support/csat/${resolved}`} variant="primary" size="md" className="mt-4 w-full">
                <Star className="size-4" aria-hidden />
                Rate this resolution
              </ButtonLink>
            </Tile>
          )}

          <Tile tint="card-muted" className="bento-in p-6" style={{ "--i": 4 } as React.CSSProperties}>
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
              <Ticket className="size-4 text-accent" aria-hidden />
              Related guides
            </p>
            <ul className="flex flex-col">
              {[
                { href: "/kb/delivery-codes/check-your-in-game-mailbox", label: "Check mailbox & recharge history" },
                { href: "/kb/delivery-codes/delivery-status-glossary", label: "Order status glossary" },
                { href: "/support/disputes/topup", label: "Open a delivery dispute" },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="flex min-h-11 cursor-pointer items-center rounded-tile-md px-1 py-2 text-sm font-medium text-accent hover:underline"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Tile>
        </div>
      </div>
    </div>
  );
}

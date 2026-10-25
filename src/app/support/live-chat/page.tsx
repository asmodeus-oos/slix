/* PAGE-078 done — /support/live-chat (real-time chat widget view) */

import Link from "next/link";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { SpLiveChat } from "@/components/support/live-chat";
import { Chat, Gift, Clock, Users } from "@/components/icon";

export const metadata = {
  title: "Live chat",
  description: "Live chat with SlixBot — instant triage, order lookup, and escalation to human agents 24/7.",
};

export default function LiveChatPage() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pb-4 pt-6 md:pt-10">
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        {/* Chat */}
        <div className="md:col-span-8">
          <div className="bento-in" style={{ "--i": 0 } as React.CSSProperties}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
                  Live chat
                </h1>
                <p className="mt-2 text-sm text-ink-soft">
                  SlixBot triages instantly, pulls up orders by number, and escalates to human
                  agents in under two minutes.
                </p>
              </div>
              <Badge tone="ok">Agents online</Badge>
            </div>
            <SpLiveChat />
          </div>
        </div>

        {/* Rail */}
        <div className="flex flex-col gap-3 md:col-span-4">
          <Tile tint="blush" className="bento-in p-6" style={{ "--i": 1 } as React.CSSProperties}>
            <p className="mb-2 flex items-center gap-2 font-display text-base font-bold text-ink">
              <Users className="size-4 text-danger" aria-hidden />
              Queue is closed right now
            </p>
            <p className="text-sm text-ink-soft">
              The agent desk is dark between <span className="tnum">03:00–03:30</span> UTC for a
              handover swap. SlixBot stays up 24/7; tickets go straight to the morning queue.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href="/support/new-ticket" variant="primary" size="md">
                Leave a message
              </ButtonLink>
            </div>
          </Tile>

          <Tile tint="card" className="bento-in p-6" style={{ "--i": 2 } as React.CSSProperties}>
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
              <Chat className="size-4 text-accent" aria-hidden />
              What SlixBot can do
            </p>
            <ul className="flex flex-col gap-2">
              {[
                "Pull any order live by SLX- number",
                "Resend receipts and delivery proof",
                "Route fraud reports straight to the desk",
                "Escalate you to a human mid-conversation",
              ].map((l) => (
                <li key={l} className="rounded-tile-md bg-card-muted px-3.5 py-2.5 text-xs font-medium text-ink-soft">
                  {l}
                </li>
              ))}
            </ul>
          </Tile>

          <Tile tint="sage" className="bento-in p-6" style={{ "--i": 3 } as React.CSSProperties}>
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
              <Gift className="size-4 text-ok" aria-hidden />
              Wait time right now
            </p>
            <p className="tnum font-display text-3xl font-bold text-ink">
              ~90<span className="ml-1 text-base text-ink-soft">seconds</span>
            </p>
            <p className="mt-1 text-2xs text-ink-faint">
              Rolling median · resets every 5 minutes
            </p>
            <div aria-hidden className="mt-3 h-2 overflow-hidden rounded-pill bg-card">
              <div className="h-full w-3/4 rounded-pill bg-ok" />
            </div>
            <Link href="/support" className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-accent hover:underline">
              <Clock className="size-3.5" aria-hidden />
              Escalate as async ticket instead
            </Link>
          </Tile>
        </div>
      </div>
    </div>
  );
}

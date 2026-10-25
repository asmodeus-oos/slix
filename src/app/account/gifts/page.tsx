/* PAGE-072 done — /account/gifts (gifts sent & received archive) */

import { Quote } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Tile } from "@/components/ui/tile";
import { AcPageTitle } from "@/components/account/kit";
import { AcCopyChip } from "@/components/account/copy-chip";
import { AC_GIFTS_RECEIVED, AC_GIFTS_SENT, acFmtDate } from "@/components/account/demo-data";

export const metadata = { title: "Gift history" };

const SENT_STATE: Record<typeof AC_GIFTS_SENT[number]["state"], { label: string; tone: "ok" | "accent" | "neutral" }> = {
  claimed: { label: "Claimed", tone: "ok" },
  delivered: { label: "Delivered", tone: "accent" },
  unclaimed: { label: "Unclaimed", tone: "neutral" },
};

export default function GiftsPage() {
  return (
    <div className="grid gap-3 md:grid-cols-12 md:gap-4">
      <div className="md:col-span-12">
        <AcPageTitle
          eyebrow="Gifting"
          title="Gift history"
          intro="Every game credit you sent — with claim status, thank-you notes and receipts — plus the gifts that found you."
        />
      </div>

      {/* Gifts sent */}
      <div className="md:col-span-12">
        <h2 className="mb-3 font-display text-xl font-bold text-ink">Gifts you sent</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {AC_GIFTS_SENT.map((g) => {
            const s = SENT_STATE[g.state];
            return (
              <Tile key={g.code} as="li" tint={g.state === "unclaimed" ? "butter" : "sand"} className="flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display font-bold text-ink">{g.gameName}</p>
                    <p className="tnum text-sm text-ink-soft">{g.label}</p>
                  </div>
                  <Badge tone={s.tone}>{s.label}</Badge>
                </div>
                <dl className="space-y-1 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-faint">Recipient</dt>
                    <dd className="truncate font-semibold text-ink">{g.recipient}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-faint">Sent</dt>
                    <dd className="tnum text-ink-soft">{acFmtDate(g.at)}</dd>
                  </div>
                </dl>
                <AcCopyChip value={g.code} label="Gift code" />
                {g.note && (
                  <p className="mt-auto border-t border-line pt-3 text-sm italic text-ink-soft">
                    <Quote className="me-1 inline size-3.5 align-[-2px] text-ink-faint" aria-hidden />
                    “{g.note}”
                  </p>
                )}
              </Tile>
            );
          })}
        </ul>
        <Tile tint="sky" className="mt-3 flex flex-wrap items-center gap-4 p-5">
          <p className="min-w-0 flex-1 text-sm text-ink-soft">
            Unclaimed codes stay live forever — nudge <span className="font-semibold text-ink">kidbro</span> with the copied code above.
          </p>
          <ButtonLink href="/gift-cards" variant="accent" size="sm">Send another gift</ButtonLink>
        </Tile>
      </div>

      {/* Gifts received */}
      <div className="md:col-span-12">
        <h2 className="mb-3 font-display text-xl font-bold text-ink">Gifts you received</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {AC_GIFTS_RECEIVED.map((g) => (
            <Tile key={`${g.from}-${g.at}`} as="li" tint="card" className="flex flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-display font-bold text-ink">{g.gameName}</p>
                  <p className="tnum text-sm text-ink-soft">{g.label} · from {g.from}</p>
                </div>
                <p className="tnum shrink-0 text-2xs text-ink-faint">{acFmtDate(g.at)}</p>
              </div>
              <blockquote className="flex items-start gap-2 rounded-tile-md bg-card-muted p-3 text-sm italic leading-relaxed text-ink-soft">
                <Quote className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                “{g.note}”
              </blockquote>
            </Tile>
          ))}
        </ul>
      </div>
    </div>
  );
}

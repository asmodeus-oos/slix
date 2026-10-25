/* PAGE-143 done — /admin/compliance/sanctions */

import { Landmark, Scale, ListChecks, Globe } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd, AhMeter } from "@/components/admin-heat/ah-ui";
import { AhSanctionsQueue, AhSanctionPolicy, ahNum, ahPct } from "@/components/admin-heat/admin-data";

export const metadata = { title: "Sanctions screening" };

/* Export compliance & sanctions screening — every payout and high-value
   purchase is screened against OFAC SDN, EU consolidated, UN 1267 and OECD
   beneficial-owner lists with fuzzy matching; hits adjudicate through the
   green/amber/red score zones below.                                         */

const stageTone = {
  "fuzzy-hit": "warn",
  review: "accent",
  "confirmed-hold": "danger",
  exonerated: "neutral",
} as const;

const listTone = {
  "OFAC SDN": "danger",
  "EU consolidated": "warn",
  "UN 1267": "danger",
  "OECD BL": "accent",
} as const;

function matchTone(pct: number): "ok" | "warn" | "danger" {
  if (pct >= 85) return "danger";
  if (pct >= 60) return "warn";
  return "ok";
}

export default function SanctionsPage() {
  const holds = AhSanctionsQueue.filter((c) => c.stage === "confirmed-hold").length;
  const reviews = AhSanctionsQueue.filter((c) => c.stage === "review").length;
  const cleared = AhSanctionsQueue.filter((c) => c.stage === "exonerated").length;
  const screenedTotal = ahNum(48_912); // 30-day screening volume sample

  return (
    <AdminShell
      title="Sanctions screening"
      subtitle="OFAC / EU / UN / OECD name screening on payouts and top-up accounts — fuzzy match, adjudication zones"
      actions={
        <Badge tone="warn" dot={false}>
          <Landmark className="size-3" aria-hidden />
          FIU gateway live
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <AhKpi label="Screened (30d)" value={screenedTotal} hint="names, aliases, DOB vectors" />
          <AhKpi label="Confirmed holds" value={String(holds)} hint="assets frozen, payout rails blocked" />
          <AhKpi label="In adjudication" value={String(reviews)} hint="manual review queue" />
          <AhKpi label="Exonerated" value={String(cleared)} hint="cleared on kyc documents" />
          <AhKpi label="False-positive rate" value={ahPct(1.7, 1)} hint="well under the 5% audit bar" />
        </div>

        {/* Screening queue */}
        <AhTableWrap label="Sanctions screening queue">
          <thead>
            <tr>
              <AhTh>Case</AhTh>
              <AhTh>Name (as screened)</AhTh>
              <AhTh>List source</AhTh>
              <AhTh align="end">Match score</AhTh>
              <AhTh>Country</AhTh>
              <AhTh>Screened at</AhTh>
              <AhTh align="end">Stage</AhTh>
              <AhTh>Adjudicator note</AhTh>
            </tr>
          </thead>
          <tbody>
            {AhSanctionsQueue.map((c) => (
              <tr key={c.id}>
                <AhTd>
                  <span className="tnum font-mono text-[13px] font-semibold text-ink">{c.id}</span>
                </AhTd>
                <AhTd>
                  <span className="text-[13px] font-semibold text-ink">{c.name}</span>
                </AhTd>
                <AhTd>
                  <Badge tone={listTone[c.list]} dot={false}>
                    {c.list}
                  </Badge>
                </AhTd>
                <AhTd align="end">
                  <span className="flex items-center justify-end gap-2">
                    <span className="text-[13px] font-semibold text-ink">{ahPct(c.matchPct, 0)}</span>
                    <span className="w-16">
                      <AhMeter
                        value={c.matchPct}
                        color={
                          matchTone(c.matchPct) === "danger"
                            ? "var(--danger)"
                            : matchTone(c.matchPct) === "warn"
                              ? "var(--warn)"
                              : "var(--ok)"
                        }
                        height={5}
                        label={`Match score ${c.matchPct}%`}
                      />
                    </span>
                  </span>
                </AhTd>
                <AhTd>
                  <span className="tnum font-mono text-2xs text-ink-soft">{c.country}</span>
                </AhTd>
                <AhTd>
                  <span className="tnum font-mono text-2xs text-ink-soft">{c.screened}</span>
                </AhTd>
                <AhTd align="end">
                  <Badge tone={stageTone[c.stage]} dot={false}>
                    {c.stage}
                  </Badge>
                </AhTd>
                <AhTd>
                  <span className="block max-w-72 whitespace-normal text-2xs leading-snug text-ink-soft">{c.note}</span>
                </AhTd>
              </tr>
            ))}
          </tbody>
        </AhTableWrap>

        {/* Zones + mechanics */}
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <AhCard title="Score zones" icon={<Scale className="size-4" />} note="green / amber / red">
              <ul className="flex flex-col">
                {AhSanctionPolicy.map((p) => (
                  <li
                    key={p.zone}
                    className="flex flex-wrap items-center gap-3 border-b border-line py-3 last:border-b-0"
                  >
                    <Badge tone={p.zone === "red" ? "danger" : p.zone === "amber" ? "warn" : "ok"} dot={false}>
                      {p.zone}
                    </Badge>
                    <span className="tnum font-mono text-xs font-semibold text-ink">{p.score}</span>
                    <span className="text-xs text-ink-soft">{p.thresholdLabel}</span>
                    <span className="ms-auto text-2xs text-ink-faint">{p.action}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-2xs leading-relaxed text-ink-faint">
                Red-zone hits freeze instantly — the compliance officer cannot un-freeze alone; a second SUPER_ADMIN
                approval is required to release, and every release is exported to the audit charter.
              </p>
            </AhCard>
          </div>

          <div className="space-y-3 lg:col-span-7">
            <AhCard title="How screening runs" icon={<Globe className="size-4" />} note="match pipeline">
              <ul className="space-y-2 text-[13px] text-ink-soft">
                <li>Screening fires on KYC document acceptance, payout batch inclusion and every top-up above $500-equivalent.</li>
                <li>The matcher normalizes diacritics and transliterations, then scores Levenshtein distance against name + DOB vectors; country codes raise or lower the prior.</li>
                <li>Lists refresh daily at 04:00Z from signed mirrors; a failed refresh degrades screening to fail-closed, not fail-open.</li>
              </ul>
            </AhCard>

            <AhCard title="Adjudication rules" icon={<ListChecks className="size-4" />} note="COMPLIANCE_OFFICER">
              <ul className="space-y-2 text-[13px] text-ink-soft">
                <li>Amber cases must close within 30 days of the hit: either identity verified or hold confirmed — nothing may sit silently.</li>
                <li>A confirmed hold severs wallet spend, payout rails and gift transfers before any user-facing error surfaces.</li>
                <li>Federal penalty exposure is the reason for zero tolerance — one released true-positive outweighs thousands of false positives.</li>
              </ul>
            </AhCard>
          </div>
        </div>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            Sanctions screening is a <strong className="text-ink">legal shield, not a fraud tool</strong> — its misses are
            fines and blocked correspondent rails, its hits are embarrassing but cheap. That is why the amber zone errs
            generous (human review decides) while the red zone errs brutal (freeze first, judge later). Screening results
            never appear in the player-facing UI; exonerations resolve invisibly.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}

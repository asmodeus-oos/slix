/* PAGE-138 done — /admin/compliance/kyc */

import { ListChecks, Fingerprint, Eye, FileText, ArrowRight } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd } from "@/components/admin-heat/ah-ui";
import { AhCheckDot } from "@/components/admin-heat/ah-forms";
import { AhKycTiers, AhKycQueue, ahNum, ahUsd } from "@/components/admin-heat/admin-data";

export const metadata = { title: "KYC queue" };

/* Document review queue: ID submissions, selfie liveness checks, and tier
   upgrades (deposits ledger ref: liability:wallet). Approvals raise the
   customer's daily cap tier; rejections freeze payment rails. */

const pending = AhKycQueue.filter((c) => c.status === "pending");
const rejected = AhKycQueue.filter((c) => c.status === "rejected");
const approved = AhKycQueue.filter((c) => c.status === "approved");

const statusTone = { pending: "warn", approved: "ok", rejected: "danger" } as const;

const sumAt = (fn: (c: (typeof AhKycQueue)[number]) => boolean) =>
  AhKycQueue.filter(fn).reduce((a, c) => a + (c.spending30dCents ?? 0), 0);

export default function KycPage() {
  return (
    <AdminShell
      title="KYC queue"
      subtitle="Passport / ID reviews, selfie liveness checks and tier-2 upgrade approvals"
      actions={
        <Badge tone="warn" dot={false}>
          {pending.length} awaiting review
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AhKpi label="In queue" value={String(pending.length)} hint={`${approved.length} approved · ${rejected.length} rejected today`} />
          <AhKpi
            label="Tier-2 holders"
            value={ahNum(AhKycTiers[1].count)}
            hint={AhKycTiers[1].cap}
          />
          <AhKpi label="Pending spend exposure" value={ahUsd(sumAt((c) => c.status === "pending"))} hint="capped at tier-1 $400/24h" />
          <AhKpi label="Median decision time" value="6.4 h" deltaPct={-12.1} inverse hint="submission to bucket" />
        </div>

        {/* Tier ladder */}
        <div className="grid gap-3 lg:grid-cols-3">
          {AhKycTiers.map((t, i) => (
            <AhCard key={t.tier} title={`Tier ${t.tier}`} note={t.cap} icon={<Fingerprint className="size-4" />}>
              <p className="tnum font-mono text-2xl font-bold text-ink">{ahNum(t.count)}</p>
              <p className="text-[13px] text-ink-soft">{t.requirements}</p>
              <div className="mt-3">
                <Badge tone={i < 2 ? "accent" : "warn"} dot={false}>
                  {["upgrade path", "identity verified", "manual AML sign-off"][i]}
                </Badge>
              </div>
            </AhCard>
          ))}
        </div>

        {/* Review queue */}
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <AhTableWrap label="KYC review queue">
              <thead>
                <tr>
                  <AhTh>Case</AhTh>
                  <AhTh>Player</AhTh>
                  <AhTh align="end">Tier</AhTh>
                  <AhTh align="end">Submitted</AhTh>
                  <AhTh>Documents</AhTh>
                  <AhTh align="end">Status</AhTh>
                </tr>
              </thead>
              <tbody>
                {[...AhKycQueue].sort((a, b) => a.submitted.localeCompare(b.submitted)).map((c) => (
                  <tr key={c.id}>
                    <AhTd className="font-mono font-semibold text-ink">{c.id}</AhTd>
                    <AhTd>
                      <span className="font-semibold text-ink">{c.player}</span>
                      {(c.spending30dCents ?? 0) > 0 && (
                        <span className="block tnum text-2xs text-ink-faint">
                          spent {ahUsd(c.spending30dCents ?? 0)} last 30d
                        </span>
                      )}
                    </AhTd>
                    <AhTd align="end">
                      <Badge tone="neutral" dot={false} className="font-mono">
                        T{c.tier}
                      </Badge>
                    </AhTd>
                    <AhTd align="end">
                      <span className="tnum font-mono text-2xs text-ink-faint">{c.submitted}</span>
                    </AhTd>
                    <AhTd>
                      <span className="flex flex-wrap gap-1.5">
                        {c.docs.map((d) => (
                          <AhCheckDot key={d.name} state={d.state} />
                        ))}
                      </span>
                      {c.limboReason && (
                        <span className="mt-1 block max-w-64 text-2xs leading-snug text-warn" title={c.limboReason}>
                          {c.limboReason}
                        </span>
                      )}
                    </AhTd>
                    <AhTd align="end">
                      <Badge tone={statusTone[c.status]} dot={false}>
                        {c.status}
                      </Badge>
                    </AhTd>
                  </tr>
                ))}
              </tbody>
            </AhTableWrap>
          </div>

          {/* Review workflow */}
          <div className="space-y-3 lg:col-span-4">
            <AhCard title="Review workflow" icon={<ListChecks className="size-4" />}>
              <ol className="space-y-2.5 text-[13px] text-ink-soft">
                <li className="flex items-start gap-2">
                  <Eye className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                  <span>Watch both views: the document is only half the case — the liveness frame must recapture the same face.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Fingerprint className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                  <span>Bounce mismatches back once with a generous note; two identical failures auto-reject.</span>
                </li>
                <li className="flex items-start gap-2">
                  <FileText className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                  <span>Approval raises the customer spending cap only — payout rails stay locked until AML sign-off (page 140).</span>
                </li>
              </ol>
            </AhCard>

            <AhCard title="Tier ladder mechanics" icon={<ArrowRight className="size-4" />}>
              <ul className="space-y-2.5 text-[13px] text-ink-soft">
                <li>Tier-1 → 2 needs the three doc chips above; decision target 24h.</li>
                <li>Tier-3 requires Tier-2 plus proof-of-address and a manual AML sign-off — treated as a SAR-risk roll-forward decision.</li>
                <li>Downgrades are automatic on wallet inactivity 180d or new sanctions list hit (page 143).</li>
              </ul>
            </AhCard>
          </div>
        </div>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            KYC documents are encrypted at the application layer before storage — reviewers see render-side previews, never
            raw blobs. Opening a case is audit-logged to the SIEM stream (page 141).
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}

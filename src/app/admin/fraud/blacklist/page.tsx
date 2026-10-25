/* PAGE-137 done — /admin/fraud/blacklist */

import { Ban, Lock, Search, Plus } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd } from "@/components/admin-heat/ah-ui";
import { AhBlacklistForm } from "@/components/admin-heat/ah-forms";
import { AhBlacklist, ahNum, type AhSeverity } from "@/components/admin-heat/admin-data";

export const metadata = { title: "Blacklist manager" };

/* Centralized banned-entity repository: IPs/CIDRs, player IDs, email domains,
   card BINs. Raw values are HMAC-digested, never stored plaintext (form
   island mirrors that behavior). Fast lookup feeds the checkout engine. */

const permanent = AhBlacklist.filter((b) => b.expiry === "permanent").length;
const totalHits = AhBlacklist.reduce((a, b) => a + b.hits, 0);
const topHit = [...AhBlacklist].sort((a, b) => b.hits - a.hits)[0];

const kindLabel: Record<string, string> = {
  email: "email / domain",
  ip: "IP / CIDR",
  player_id: "player ID",
  card: "card / BIN",
};

const sevTone: Record<AhSeverity, "accent" | "warn" | "danger"> = {
  low: "accent",
  medium: "accent",
  high: "warn",
  block: "danger",
};

export default function BlacklistPage() {
  return (
    <AdminShell
      title="Blacklist manager"
      subtitle="Banned IPs, CIDRs, player IDs, email domains and card BINs — HMAC-keyed, constant-time match"
      actions={
        <Badge tone="accent" dot={false}>
          COMPLIANCE_OFFICER scope
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AhKpi label="Active entries" value={String(AhBlacklist.length)} hint={`${permanent} permanent`} />
          <AhKpi label="Block hits (30d)" value={ahNum(totalHits)} hint="checkout-time matches" />
          <AhKpi label="Top entry" value={ahNum(topHit.hits)} hint={`${topHit.display} · ${topHit.reason}`} />
          <AhKpi label="Digest rotation" value="daily" hint="HMAC-SHA256, keyed per day" />
        </div>

        <div className="grid gap-3 lg:grid-cols-12">
          {/* Add form (client island) */}
          <div className="lg:col-span-5">
            <section className="rounded-tile bg-card shadow-tile">
              <header className="flex items-center gap-2 border-b border-line px-4 py-3">
                <span className="text-ink-faint [&_svg]:size-4">
                  <Plus />
                </span>
                <h2 className="min-w-0 truncate text-sm font-bold text-ink">Add to blacklist</h2>
                <div className="ms-auto shrink-0">
                  <Badge tone="warn" dot={false}>
                    offline in demo
                  </Badge>
                </div>
              </header>
              <div className="p-4">
                <AhBlacklistForm />
              </div>
            </section>
          </div>

          {/* Repository */}
          <div className="lg:col-span-7">
            <AhTableWrap label="Blacklist repository" className="h-full">
              <thead>
                <tr>
                  <AhTh>Entry</AhTh>
                  <AhTh>Kind</AhTh>
                  <AhTh>Digest</AhTh>
                  <AhTh>Reason</AhTh>
                  <AhTh align="end">Hits</AhTh>
                  <AhTh align="end">Expiry</AhTh>
                </tr>
              </thead>
              <tbody>
                {[...AhBlacklist].sort((a, b) => b.hits - a.hits).map((b) => (
                  <tr key={b.id}>
                    <AhTd>
                      <span className="tnum font-mono text-[13px] font-semibold text-ink">{b.display}</span>
                      <span className="block tnum text-2xs text-ink-faint">{b.id} · added {b.addedAt}</span>
                    </AhTd>
                    <AhTd>
                      <Badge tone="neutral" dot={false}>
                        {kindLabel[b.kind]}
                      </Badge>
                    </AhTd>
                    <AhTd>
                      <span className="tnum font-mono text-2xs text-ink-faint">{b.digest}</span>
                    </AhTd>
                    <AhTd>
                      <span className="block max-w-44 truncate text-ink-soft" title={b.reason}>{b.reason}</span>
                    </AhTd>
                    <AhTd align="end">
                      <span className="tnum font-mono font-semibold text-ink">{ahNum(b.hits)}</span>
                    </AhTd>
                    <AhTd align="end">
                      <div className="flex items-center justify-end gap-2">
                        <Badge tone={sevTone[b.severity]} dot={false}>
                          {b.severity}
                        </Badge>
                        <span className={`tnum text-2xs ${b.expiry === "permanent" ? "font-semibold text-danger" : "text-ink-faint"}`}>
                          {b.expiry}
                        </span>
                      </div>
                    </AhTd>
                  </tr>
                ))}
              </tbody>
            </AhTableWrap>
          </div>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          {/*storage policy */}
          <AhCard title="Storage policy" icon={<Lock className="size-4" />}>
            <ul className="space-y-2.5 text-[13px] text-ink-soft">
              <li className="flex items-start gap-2">
                <Lock className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                <span>
                  Raw identifiers never enter the database; only the masked preview plus the rotating-hash digest is stored,
                  exactly as the add-form previews above.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Search className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                <span>Lookup at checkout is constant-time digest against digest — no LIKE scanning, no timing side-channel.</span>
              </li>
            </ul>
          </AhCard>

          {/* Expiry semantics */}
          <AhCard title="Expiry semantics" icon={<Ban className="size-4" />}>
            <ul className="space-y-2.5 text-[13px] text-ink-soft">
              <li className="flex items-start gap-2">
                <Badge tone="accent" dot={false}>1 hour</Badge>
                <span>burst window for chargeback-happy cards — wait for the bank to settle.</span>
              </li>
              <li className="flex items-start gap-2">
                <Badge tone="warn" dot={false}>30 days</Badge>
                <span>default for bot farms and burner domains; auto-renews if the digest hits keep matching.</span>
              </li>
              <li className="flex items-start gap-2">
                <Badge tone="danger" dot={false}>permanent</Badge>
                <span>resolves from confirmed chargeback laundering or sanctions action — manual only, dual sign-off.</span>
              </li>
            </ul>
          </AhCard>
        </div>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            This repository is the read source for the checkout engine and the SIEM stream — blocking decisions here appear
            on page 141 as <span className="tnum font-mono">blacklist.hit</span> events. Removals leave tombstones so the
            reason trail survives audits.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}

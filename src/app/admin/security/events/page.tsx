/* PAGE-141 done — /admin/security/events */

import { History, KeyRound, Lock, Database, ShieldCheck } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd } from "@/components/admin-heat/ah-ui";
import { AhSecEvents, ahNum } from "@/components/admin-heat/admin-data";

export const metadata = { title: "Security events" };

/* Immutable SIEM audit stream: admin logins/geo-jumps, permission changes,
   voucher uploads, refund overrides, bot blockade events. Append-only with
   hash-chaining — the commander's single source of "who did what". */

const blocked = AhSecEvents.filter((e) => e.severity === "block").length;
const high = AhSecEvents.filter((e) => e.severity === "high").length;

const sevTone = {
  low: "neutral",
  medium: "accent",
  high: "warn",
  block: "danger",
} as const;

export default function SecurityEventsPage() {
  return (
    <AdminShell
      title="Security events"
      subtitle="Immutable SIEM audit stream — admin logins, permission changes, voucher uploads, refund overrides"
      actions={
        <Badge tone="ok" dot={false}>
          <ShieldCheck className="size-3" aria-hidden />
          chain intact
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AhKpi label="Events (24h)" value={String(AhSecEvents.length)} hint="rolling window sample" />
          <AhKpi label="High severity" value={String(high)} hint="step-up auth enforced" />
          <AhKpi label="Blocked / auto-handled" value={String(blocked)} hint="rate-limited at the edge" />
          <AhKpi label="Chain integrity" value="verified" hint="hash-linked, append-only" />
        </div>

        {/* Event stream */}
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-9">
            <AhTableWrap label="Security event stream">
              <thead>
                <tr>
                  <AhTh>Timestamp</AhTh>
                  <AhTh>Event</AhTh>
                  <AhTh>Actor</AhTh>
                  <AhTh>Origin</AhTh>
                  <AhTh align="end">Severity</AhTh>
                  <AhTh>Detail</AhTh>
                </tr>
              </thead>
              <tbody>
                {AhSecEvents.map((e) => (
                  <tr key={e.ts}>
                    <AhTd>
                      <span className="tnum font-mono text-2xs font-semibold text-ink">{e.ts}</span>
                    </AhTd>
                    <AhTd>
                      <span className="tnum font-mono text-[13px] text-ink-soft">{e.event}</span>
                    </AhTd>
                    <AhTd>
                      <span className="tnum font-mono text-2xs font-semibold text-ink">{e.actor}</span>
                    </AhTd>
                    <AhTd>
                      <span className="tnum max-w-32 truncate font-mono text-2xs text-ink-faint" title={e.ip}>{e.ip}</span>
                    </AhTd>
                    <AhTd align="end">
                      <Badge tone={sevTone[e.severity]} dot={false}>
                        {e.severity}
                      </Badge>
                    </AhTd>
                    <AhTd>
                      <span className="block max-w-80 whitespace-normal text-2xs leading-snug text-ink-soft">{e.detail}</span>
                    </AhTd>
                  </tr>
                ))}
              </tbody>
            </AhTableWrap>
          </div>

          <div className="space-y-3 lg:col-span-3">
            <AhCard title="Stream guarantees" icon={<Lock className="size-4" />}>
              <ul className="space-y-2 text-[13px] text-ink-soft">
                <li>Append-only storage; edits are impossible by schema, corrections post follow-ups.</li>
                <li>Each entry seals the prior hash — tampering breaks the chain visibly.</li>
                <li>Retention 400 days, then cold archive under the audit charter.</li>
              </ul>
            </AhCard>

            <AhCard title="Key admin events" icon={<KeyRound className="size-4" />} note="watchlist">
              <ul className="space-y-2 text-[13px] text-ink-soft">
                <li><span className="tnum font-mono text-xs">permission.change</span> — RBAC grant/revoke, dual-office approval.</li>
                <li><span className="tnum font-mono text-xs">vault.upload</span> — voucher batch ingest, SHA-256 manifest attached.</li>
                <li><span className="tnum font-mono text-xs">refund.override</span> — manual refunds outside the auto window.</li>
              </ul>
            </AhCard>
          </div>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          <AhCard title="Response playbook" icon={<History className="size-4" />}>
            <ul className="space-y-2.5 text-[13px] text-ink-soft">
              <li className="flex items-start gap-2">
                <KeyRound className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                <span>Geo-jump or entropy collapse enforces step-up (WebAuthn key) before any token issue — never a silent recovery.</span>
              </li>
              <li className="flex items-start gap-2">
                <Lock className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                <span>OTP bruteforce locks the account, never a global flag; clears after the 15-minute quarantine automatically.</span>
              </li>
            </ul>
          </AhCard>

          <AhCard title="Downstream consumers" icon={<Database className="size-4" />}>
            <ul className="space-y-2.5 text-[13px] text-ink-soft">
              <li>The fraud rule chain (page 136) and blacklist engine (page 137) read this stream to auto-open entries.</li>
              <li>SIEM feeds the audit export modules (page 132) so auditors see admin activity without DB access.</li>
            </ul>
            <p className="mt-2 text-2xs text-ink-faint">
              {ahNum(8)} of 8 events in this window resolve without a credential reset — usual cadence.
            </p>
          </AhCard>
        </div>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            This log is the paper trail for every privileged action across the console — the refund override, the voucher
            upload manifests, RBAC changes. It is intentionally <strong className="text-ink">read-only for admins</strong> and
            routed to the off-platform SIEM collector.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}

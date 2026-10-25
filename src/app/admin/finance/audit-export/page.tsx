/* PAGE-132 done — /admin/finance/audit-export */

import { Download, Database, FileText, History } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd } from "@/components/admin-heat/ah-ui";
import { AhExportModules, AhExportRuns, ahNum, ahUsd } from "@/components/admin-heat/admin-data";

export const metadata = { title: "Audit export center" };

/* Certified GAAP/IFRS export center: builds signed data-room bundles for
   external auditors and the tax accountant from a fixed module checklist.
   Exports are hash-sealed and time-limited (30-day download window). */

const readyRuns = AhExportRuns.filter((r) => r.status === "ready");
const formats = new Set(AhExportRuns.map((r) => r.format));

export default function AuditExportPage() {
  return (
    <AdminShell
      title="Audit export center"
      subtitle="Certified GAAP / IFRS exports, trial balances and CSV bundles for external accountants"
      actions={
        <Badge tone="accent" dot={false}>
          FINANCE_DIRECTOR scope
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AhKpi label="Export runs" value={String(AhExportRuns.length)} hint={`${readyRuns.length} ready to download`} />
          <AhKpi label="Formats" value={String(formats.size)} hint={["CSV", "JSON", "PDF"].join(" · ")} />
          <AhKpi label="Modules tracked" value={String(AhExportModules.length)} hint="from 8 ledger domains" />
          <AhKpi label="Integrity" value="SHA-256" hint="manifest sealed on build" />
        </div>

        {/* Runs table */}
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <AhTableWrap label="Recent export runs">
              <thead>
                <tr>
                  <AhTh>Run</AhTh>
                  <AhTh>Name</AhTh>
                  <AhTh>Range</AhTh>
                  <AhTh align="end">Format</AhTh>
                  <AhTh align="end">Size</AhTh>
                  <AhTh align="end">Status</AhTh>
                </tr>
              </thead>
              <tbody>
                {AhExportRuns.map((r) => (
                  <tr key={r.id}>
                    <AhTd className="font-mono font-semibold text-ink">{r.id}</AhTd>
                    <AhTd>
                      <span className="font-semibold text-ink">{r.name}</span>
                      <span className="block max-w-64 truncate text-2xs text-ink-faint">{r.modules.join(" · ")}</span>
                    </AhTd>
                    <AhTd className="tnum font-mono text-2xs text-ink-soft">{r.range}</AhTd>
                    <AhTd align="end">
                      <Badge tone="neutral" dot={false}>
                        {r.format}
                      </Badge>
                    </AhTd>
                    <AhTd align="end">
                      <span className="tnum font-mono text-ink-soft">{r.sizeKb === 0 ? "—" : `${ahNum(r.sizeKb)} KB`}</span>
                    </AhTd>
                    <AhTd align="end">
                      <Badge tone={r.status === "ready" ? "ok" : r.status === "building" ? "accent" : "warn"} dot={false}>
                        {r.status}
                      </Badge>
                    </AhTd>
                  </tr>
                ))}
              </tbody>
            </AhTableWrap>
          </div>

          {/* Module checklist */}
          <AhCard title="Export modules" note="checklist of the bundle" icon={<Database className="size-4" />} className="lg:col-span-4">
            <ul className="flex flex-col">
              {AhExportModules.map((m, i, arr) => (
                <li key={m} className={`flex items-center gap-2.5 py-2 ${i < arr.length - 1 ? "border-b border-line" : ""}`}>
                  <FileText className="size-3.5 shrink-0 text-ink-faint" aria-hidden />
                  <span className="flex-1 truncate text-[13px] text-ink-soft">{m}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-2xs text-ink-faint">
              Module set is pinned by the audit charter (2026 edition); removing a module mid-quarter voids the bundle&apos;s
              attestation stamp.
            </p>
          </AhCard>
        </div>

        <div className="grid gap-3 lg:grid-cols-12">
          {/* Retention / WORM */}
          <AhCard title="Delivery & retention policy" icon={<History className="size-4" />} className="lg:col-span-7">
            <ul className="space-y-2.5 text-[13px] text-ink-soft">
              <li className="flex items-start gap-2">
                <Download className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                <span>
                  Bundles live behind a 30-day signed URL. After expiry, regenerate — never re-serve — so a stale fiscal
                  snapshot can&apos;t circulate.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Database className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                <span>Source-of-truth is read-replica WORM storage; exports never hold write-back privileges.</span>
              </li>
              <li className="flex items-start gap-2">
                <FileText className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                <span>Every run embeds the generator identity (admin + scope) into the manifest header.</span>
              </li>
            </ul>
          </AhCard>

          {/* Latest snapshot */}
          <AhCard title="Last teneral snapshot" note="ready-to-share" className="lg:col-span-5">
            <dl className="flex flex-col">
              {[
                { k: "Trial balance", v: ahUsd(8_642_100) },
                { k: "Liabilities settled", v: ahUsd(6_110_500) },
                { k: "Liability — tax", v: ahUsd(1_103_200) },
                { k: "Retained earnings delta", v: ahUsd(2_084_000) },
              ].map((row, i, a) => (
                <div key={row.k} className={`flex items-baseline justify-between py-2.5 ${i < a.length - 1 ? "border-b border-line" : ""}`}>
                  <dt className="text-[13px] text-ink-soft">{row.k}</dt>
                  <dd className="tnum font-mono text-[13px] font-semibold text-ink">{row.v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-2xs text-ink-faint">
              These header numbers come from the trial-balance module in run EXP-3301 and tie to the finance home P&L month
              block.
            </p>
          </AhCard>
        </div>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            Exports are derived artifacts only — auditors work off the immutable journal. Trial balance equality and{" "}
            <strong className="text-ink">assertBalanced()</strong> run at build time, so a generated bundle is guaranteed
            internally consistent as of its <span className="tnum font-mono">createdAt</span> timestamp.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}

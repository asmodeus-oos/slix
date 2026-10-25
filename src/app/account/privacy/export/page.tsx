/* PAGE-070 done — /account/privacy/export (GDPR/CCPA data export) */

import { Clock, FileText, Shield } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { AcPageTitle } from "@/components/account/kit";
import { AcExportFlow } from "@/components/account/export-flow";

export const metadata = { title: "Download my data" };

export default function PrivacyExportPage() {
  return (
    <div className="grid gap-3 md:grid-cols-12 md:gap-4">
      <div className="md:col-span-12">
        <AcPageTitle
          eyebrow="Privacy"
          title="Download my data"
          intro="Automated compliance self-service under GDPR & CCPA — request a complete ZIP archive of everything Slix stores about you, in machine-readable JSON."
        />
      </div>

      {/* Request flow */}
      <Tile tint="sand" className="p-6 md:col-span-7">
        <h2 className="font-display text-lg font-bold text-ink">What the archive contains</h2>
        <div className="mt-4">
          <AcExportFlow />
        </div>
      </Tile>

      {/* Compliance side panel */}
      <div className="grid content-start gap-3 md:col-span-5">
        <Tile tint="sage" className="p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
            <Shield className="size-4 text-ok" aria-hidden /> Your rights
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-soft">
            <li><span className="font-semibold text-ink">Access</span> — GDPR Art. 15 / CCPA “know”.</li>
            <li><span className="font-semibold text-ink">Portability</span> — GDPR Art. 20, portable JSON format.</li>
            <li><span className="font-semibold text-ink">Rectification & erasure</span> — see the <a href="/account/privacy/delete" className="font-semibold text-accent underline-offset-2 hover:underline">closure page</a>.</li>
            <li><span className="font-semibold text-ink">SLA</span> — worst case <span className="tnum font-semibold text-ink">30 days</span>, we usually deliver in hours.</li>
          </ul>
        </Tile>
        <Tile tint="sky" className="p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
            <FileText className="size-4 text-accent" aria-hidden /> Notes
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-soft">
            <li className="flex items-start gap-2"><Clock className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden /> Concurrent requests reuse the latest archive — check your email first.</li>
            <li className="flex items-start gap-2"><Shield className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden /> Third-party payment data is summarized; card PANs were never stored.</li>
            <li className="flex items-start gap-2"><FileText className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden /> Fraud-adjacent records are redacted per legal-hold policy.</li>
          </ul>
        </Tile>
      </div>
    </div>
  );
}

/* PAGE-054 done — /account/kyc/tier-2 */

import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Tile } from "@/components/ui/tile";
import { AuthShellLayout, bentoDelay } from "@/components/auth/auth-shell";
import { AuAuthHeading } from "@/components/auth/auth-heading";
import { AuAlert } from "@/components/auth/alert";
import { AuSkeletonPane } from "@/components/auth/auth-skeleton";
import { AuTier2Form } from "./tier2-form";

export const metadata = {
  title: "KYC — Tier 2",
  description:
    "Advanced compliance verification: government ID documents, facial liveness and AML declarations for $5,000+ monthly volume.",
};

/* The locked-state tile shown when the flow is not opened for preview. */
function LockedNotice() {
  return (
    <div className="space-y-4">
      <AuAlert tone="info" title="Tier 2 opens after Tier 1 is approved">
        {"Advanced verification is reserved for high-volume accounts. Finish the basic checks first — approval usually lands within minutes and this flow unlocks immediately after."}
      </AuAlert>
      <ul className="space-y-3 text-sm leading-relaxed text-ink-soft">
        <li className="flex gap-3">
          <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
          {"You will need a passport or driver's license and a proof of address not older than three months."}
        </li>
        <li className="flex gap-3">
          <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
          {"A short facial liveness recording happens in a secure embedded widget — no video is stored."}
        </li>
        <li className="flex gap-3">
          <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
          {"Set aside ten minutes — documents go in once, nothing is re-requested later."}
        </li>
      </ul>
      <ButtonLink href="/account/kyc/tier-2?preview=1" variant="secondary" size="sm">
        Preview the flow (demo)
      </ButtonLink>
    </div>
  );
}

/* Gate: without `?preview=1` the page shows the locked notice; the demo
   preview unlocks the full document + liveness + AML flow. The awaited
   read lives inside this component so the shell streams first.          */
async function Tier2Gate({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string | string[] }>;
}) {
  const { preview } = await searchParams;
  if (preview !== "1") {
    return <LockedNotice />;
  }
  return <AuTier2Form />;
}

export default function KycTier2Page(Props: PageProps<"/account/kyc/tier-2">) {
  return (
    <AuthShellLayout>
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        <Tile
          tint="card"
          className="bento-in col-span-12 p-6 md:col-span-7 md:p-8"
          style={bentoDelay(0)}
        >
          <span className="inline-flex items-center gap-1.5 rounded-pill bg-warn-soft px-2.5 py-1 text-xs font-semibold text-warn">
            <span aria-hidden className="size-1.5 rounded-pill bg-current opacity-80" />
            Review may take 1–3 business days
          </span>
          <AuAuthHeading
            className="mt-4"
            eyebrow="KYC verification"
            title="Advanced compliance checks"
            sub="For volumes above $5,000 per month. Government documents, a liveness recording and an anti-money-laundering declaration keep payment rails clean."
          />
          <div className="mt-8">
            <Suspense fallback={<AuSkeletonPane />}>
              <Tier2Gate searchParams={Props.searchParams} />
            </Suspense>
          </div>
        </Tile>

        <div className="col-span-12 flex flex-col gap-3 md:col-span-5">
          <Tile tint="danger" className="bento-in p-6" style={bentoDelay(1)}>
            <p className="text-2xs font-semibold tracking-widest text-danger uppercase">
              AML &amp; regulatory notice
            </p>
            <ul className="mt-4 space-y-3.5 text-sm leading-relaxed text-ink-soft">
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-danger" />
                {"Applies to monthly volumes of $5,000 and above — anti-money-laundering thresholds, not an optional step."}
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-danger" />
                {"A short source-of-funds declaration may be requested — payslips, invoices or bank statements are accepted."}
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-danger" />
                {"Documents are encrypted in transit and at rest, and retained for five years as the rule requires."}
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-danger" />
                {"Access is limited to authorized compliance staff — customer support never sees raw documents."}
              </li>
            </ul>
          </Tile>

          <Tile tint="card-muted" className="bento-in p-5" style={bentoDelay(2)}>
            <h2 className="font-display text-lg font-bold text-ink">Why this tier exists</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {"High-volume purchases are a laundering magnet: stolen cards bought into credit, credits move on as clean-looking vouchers. Person-level proof breaks that path — and honest players lose nothing but a few minutes."}
            </p>
          </Tile>
        </div>
      </div>
    </AuthShellLayout>
  );
}

/* PAGE-089 done — /admin/auth/unauthorized */

import Link from "next/link";
import { AcAuthStrip } from "@/components/admin-catalog/AcAuthShell";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Globe, Bell } from "@/components/icon";

export const metadata = { title: "Access blocked" };

const BLOCK_ROWS: { ip: string; range: string; verdict: string; tone: "ok" | "warn" | "danger" }[] = [
  { ip: "203.0.113.87", range: "203.0.113.0/24", verdict: "Not on allowlist — SIEM alert dispatched", tone: "danger" },
  { ip: "10.64.3.12", range: "10.64.0.0/16 (corp VPN)", verdict: "Allowed", tone: "ok" },
  { ip: "172.28.9.140", range: "172.28.0.0/14 (partner)", verdict: "Allowed — read-only roles", tone: "warn" },
];

export default function AdminUnauthorizedPage() {
  return (
    <>
      <AcAuthStrip verification="Perimeter verdict rendered before any admin surface exists" />
      <main className="mx-auto grid max-w-5xl items-start gap-4 px-4 py-10 md:gap-6 lg:grid-cols-[1fr_420px]">
        <section className="rounded-tile bg-card p-6 shadow-tile md:p-10">
          <Badge tone="danger">Blocked by policy · HTTP 403</Badge>
          <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink md:text-3xl">
            This perimeter does not know your network
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
            The console answers only to connections inside the corporate<strong> IP allowlist</strong>
            {" "}— VPN or partner range. Your request arrived from
            <span className="tnum font-semibold text-ink"> 203.0.113.87</span>, which sits in an
            unmanaged range, so the auth ceremony was never opened. A SIEM alert has been queued
            with the full TLS fingerprint.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/"
              className="inline-flex h-11 cursor-pointer items-center rounded-pill bg-ink px-5 text-sm font-medium text-canvas transition-all duration-150 hover:bg-ink/85 active:scale-[0.98]"
            >
              Back to the storefront
            </Link>
            <a
              href="mailto:security@slix.internal"
              className="inline-flex h-11 items-center rounded-pill border border-line bg-card px-5 text-sm font-medium text-ink transition-colors hover:bg-card-muted"
            >
              Request allowlist access
            </a>
          </div>

          <p className="mt-8 flex items-start gap-2 border-t border-line pt-4 text-2xs text-ink-faint">
            <Bell className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            Automated dispatch: SOC sees source IP, ASN, TLS JA3 hash and a one-minute traffic
            excerpt. Repeated perimeter probes raise the alert tier silently.
          </p>
        </section>

        <aside className="space-y-4">
          <section className="rounded-tile bg-sky p-6 shadow-tile">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <Globe className="size-4 text-accent" aria-hidden /> Allowlist in force
            </h2>
            <div
              tabIndex={0}
              role="region"
              aria-label="Allowlist rows"
              className="mt-4 overflow-x-auto"
            >
              <table className="w-full min-w-72 border-collapse text-[13px]">
                <caption className="sr-only">IP allowlist verdict for recent entry attempts</caption>
                <thead>
                  <tr className="border-b border-line text-start text-2xs tracking-wider text-ink-faint uppercase">
                    <th scope="col" className="py-2 pe-3 text-start font-semibold">Source IP</th>
                    <th scope="col" className="py-2 text-start font-semibold">Verdict</th>
                  </tr>
                </thead>
                <tbody className="tnum divide-y divide-line">
                  {BLOCK_ROWS.map((r) => (
                    <tr key={r.ip} className="align-top text-ink">
                      <td className="py-3 pe-3 font-mono font-medium">{r.ip}</td>
                      <td className="py-3">
                        <Badge tone={r.tone}>{r.verdict}</Badge>
                        <span className="mt-1 block font-mono text-2xs text-ink-faint">{r.range}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-tile bg-sand p-6 shadow-tile text-xs text-ink-soft">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <ShieldCheck className="size-4 text-ok" aria-hidden /> Zero-trust note
            </h2>
            <p className="mt-2">
              Being blocked is the system working: no admin HTML, session cookies or API contracts
              leak to unlisted networks. Legitimate new sites onboard through the allowlist request
              form — never through a doorway here.
            </p>
          </section>
        </aside>
      </main>
    </>
  );
}

/* PAGE-083 done — /admin/auth/login */

import { AcAuthSplit, AcAuthStrip } from "@/components/admin-catalog/AcAuthShell";
import { AcAuthLogin } from "@/components/admin-catalog/AcAuthLogin";
import { ShieldCheck, Clock, Globe } from "@/components/icon";

export const metadata = { title: "Admin sign-in" };

const ASIDE_ROWS: { icon: React.ReactNode; title: string; body: string }[] = [
  {
    icon: <ShieldCheck className="size-4 text-ok" aria-hidden />,
    title: "Hardened gateway, zero trust",
    body: "Separated from customer-and-merchant facing global proxy sign-in addresses. No social logins, no shared SSO surprises.",
  },
  {
    icon: <Clock className="size-4 text-accent" aria-hidden />,
    title: "Rate-limited per fingerprint",
    body: "Three rejected attempts in 5 s trip a 30-second cooldown; threshold sessions page the security on-call.",
  },
  {
    icon: <Globe className="size-4 text-warn" aria-hidden />,
    title: "IP allowlist in force",
    body: "Connections outside corporate VPN ranges are refused before this form ever renders — see access blocked notes.",
  },
];

export default function AdminLoginPage() {
  return (
    <>
      <AcAuthStrip verification="Verifies every console employee / device before the first tile loads" />
      <AcAuthSplit
        aside={
          <>
            <div>
              <p className="mb-1 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
                Zero-trust perimeter · step 1 of 3
              </p>
              <p className="font-display text-lg font-bold text-ink">What this gate does</p>
            </div>
            <ul className="space-y-3">
              {ASIDE_ROWS.map((r) => (
                <li key={r.title} className="flex items-start gap-3 rounded-tile-md bg-card p-4 shadow-tile">
                  <span className="mt-0.5 shrink-0">{r.icon}</span>
                  <span>
                    <span className="block text-[13px] font-semibold text-ink">{r.title}</span>
                    <span className="mt-0.5 block text-xs text-ink-soft">{r.body}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="rounded-tile-md bg-sand px-4 py-3 text-2xs text-ink-soft">
              Argon2id hashing check: passwords are stretched server-side with 64 MiB of memory —
              comfortable on human memory, hostile to offline cracking rigs.
            </p>
          </>
        }
      >
        <AcAuthLogin />
      </AcAuthSplit>
    </>
  );
}

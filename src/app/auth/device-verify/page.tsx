/* PAGE-051 done — /auth/device-verify */

import { Badge } from "@/components/ui/badge";
import { Tile } from "@/components/ui/tile";
import { AuthShellLayout, bentoDelay } from "@/components/auth/auth-shell";
import { AuAuthHeading } from "@/components/auth/auth-heading";
import { AuAlert } from "@/components/auth/alert";
import { AuDeviceDecision } from "./device-decision";

export const metadata = {
  title: "Authorize this device",
  description:
    "A sign-in from a new device, location and browser fingerprint needs a one-tap confirmation before it lands in your account.",
};

type KnownSession = {
  device: string;
  location: string;
  ip: string;
  when: string;
};

const NEW_LOGIN = {
  device: 'Chrome 141 on MacBook Air · macOS 26',
  location: "Amsterdam, Netherlands (approximate)",
  ip: "203.0.113.42",
  network: "AS3320 · residential fiber ISP",
  fingerprint: "7C4A-91D2 · never seen on this account",
};

const KNOWN_SESSIONS: KnownSession[] = [
  { device: "MacBook Air · Chrome 141", location: "Berlin, Germany", ip: "198.51.100.9", when: "Today" },
  { device: "iPad · Safari", location: "Berlin, Germany", ip: "198.51.100.23", when: "2 weeks ago" },
  { device: "Android · TopUp app", location: "Berlin, Germany", ip: "198.51.100.41", when: "5 weeks ago" },
];

/* Decorative city-level location map (illustrative only). */
function MiniMap() {
  return (
    <figure>
      <svg viewBox="0 0 300 190" role="img" aria-label="Illustrative map of the sign-in city and your usual cities" className="w-full rounded-tile-md border border-line bg-card">
        {/* dotted plate */}
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <g className="text-ink-faint" opacity="0.35">
            {Array.from({ length: 7 }).map((_, r) =>
              Array.from({ length: 12 }).map((__, c) => (
                <circle key={`${r}-${c}`} cx={14 + c * 24} cy={14 + r * 24} r="1.4" />
              ))
            )}
          </g>
          {/* stylized rivers/coast */}
          <path d="M0 150 C 60 130 100 168 160 150 S 250 120 300 138" className="text-accent" opacity="0.5" strokeWidth="2" />
          <path d="M40 190 C 70 150 130 140 150 110 S 180 60 210 30" className="text-accent" opacity="0.3" strokeWidth="1.5" strokeDasharray="4 6" />
          {/* Berlin (trusted home) */}
          <circle cx="252" cy="156" r="5" className="text-ok" fill="currentColor" />
          <circle cx="252" cy="156" r="10" className="text-ok" opacity="0.25" strokeWidth="2" />
          {/* Amsterdam (this login) */}
          <circle cx="196" cy="96" r="6" className="text-warn" fill="currentColor" />
          <circle cx="196" cy="96" r="13" className="text-warn" opacity="0.35" strokeWidth="2" />
          <circle cx="196" cy="96" r="21" className="text-warn" opacity="0.15" strokeWidth="2" />
        </g>
        <text x="212" y="99" className="fill-ink text-2xs font-semibold">Amsterdam · now</text>
        <text x="228" y="179" className="fill-ink-soft text-2xs font-semibold">Berlin · usual</text>
      </svg>
      <figcaption className="mt-2 text-2xs text-ink-faint">
        City-level approximation only — Slix never records street precision. IP {NEW_LOGIN.ip}.
      </figcaption>
    </figure>
  );
}

export default function DeviceVerifyPage() {
  return (
    <AuthShellLayout>
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        <Tile
          tint="card"
          className="bento-in col-span-12 p-6 md:col-span-7 md:p-8"
          style={bentoDelay(0)}
        >
          <AuAuthHeading
            eyebrow="Security check"
            title="Authorize this device"
            sub="A sign-in just edged past your password, but the machine behind it is new. Confirm it is really you before anything opens."
          />

          <AuAlert
            tone="warn"
            title="Three things are new about this sign-in"
            className="mt-8"
          >
            <span className="flex flex-wrap gap-2">
              <Badge tone="warn">New browser fingerprint</Badge>
              <Badge tone="warn">New city</Badge>
              <Badge tone="warn">New network</Badge>
            </span>
          </AuAlert>

          <div className="mt-6 rounded-tile-md border border-line bg-card-muted p-4">
            <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">
              This sign-in attempt
            </p>
            <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              <div>
                <dt className="text-2xs text-ink-faint">Device</dt>
                <dd className="text-sm font-semibold text-ink">{NEW_LOGIN.device}</dd>
              </div>
              <div>
                <dt className="text-2xs text-ink-faint">Approximate location</dt>
                <dd className="text-sm font-semibold text-ink">{NEW_LOGIN.location}</dd>
              </div>
              <div>
                <dt className="text-2xs text-ink-faint">IP address</dt>
                <dd className="tnum text-sm font-semibold text-ink">{NEW_LOGIN.ip}</dd>
              </div>
              <div>
                <dt className="text-2xs text-ink-faint">Network</dt>
                <dd className="text-sm font-semibold text-ink">{NEW_LOGIN.network}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-2xs text-ink-faint">Browser fingerprint</dt>
                <dd className="tnum text-sm font-semibold text-ink">{NEW_LOGIN.fingerprint}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-4 overflow-hidden rounded-tile-md border border-line">
            <table className="w-full text-left text-sm">
              <caption className="px-4 pt-3 pb-1 text-left text-2xs font-semibold tracking-widest text-ink-faint uppercase">
                Sign-ins from the last 30 days
              </caption>
              <thead aria-hidden className="sr-only">
                <tr>
                  <th>Device</th>
                  <th>Location</th>
                  <th>IP</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {KNOWN_SESSIONS.map((s, i) => (
                  <tr key={s.device + s.when} className={i > 0 ? "border-t border-line" : ""}>
                    <td className="px-4 py-2.5 font-medium text-ink">{s.device}</td>
                    <td className="px-2 py-2.5 text-ink-soft">{s.location}</td>
                    <td className="tnum px-2 py-2.5 text-ink-soft">{s.ip}</td>
                    <td className="px-4 py-2.5 text-right">
                      <Badge tone="ok" dot={false}>Trusted</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6">
            <AuDeviceDecision />
          </div>
        </Tile>

        <div className="col-span-12 flex flex-col gap-3 md:col-span-5">
          <Tile tint="card-muted" className="bento-in p-6" style={bentoDelay(1)}>
            <MiniMap />
          </Tile>

          <Tile tint="sky" className="bento-in h-auto p-6" style={bentoDelay(2)}>
            <h2 className="font-display text-xl font-bold text-ink">What authorizing does</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-soft">
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"Marks this exact fingerprint as trusted for 30 days — repeats from this laptop will not be asked again."}
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"Locking instead: freezes new sign-ins sitewide, keeps existing sessions intact until a reset link unlocks."}
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"All events are logged with the IP above — useful if either answer surprises you."}
              </li>
            </ul>
          </Tile>
        </div>
      </div>
    </AuthShellLayout>
  );
}

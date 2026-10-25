/* PAGE-049 done — /account/security/2fa/setup */

import { Tile } from "@/components/ui/tile";
import { AuthShellLayout, bentoDelay } from "@/components/auth/auth-shell";
import { AuAuthHeading } from "@/components/auth/auth-heading";
import { AuAlert } from "@/components/auth/alert";
import { AuSetupWorkflow } from "./setup-workflow";

export const metadata = {
  title: "Set up two-factor authentication",
  description:
    "Enroll a TOTP authenticator app — QR scan, manual key, confirmation code and recovery codes.",
};

/* Deterministic 21×21 QR look-alike (LCG noise + finder squares) so the
   printed markup never shifts between server and client renders.        */
function pseudoMatrix(): boolean[][] {
  let s = 0x5eed_1a0b;
  const next = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  const n = 21;
  const m: boolean[][] = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      m[y][x] = next() > 0.52;
    }
  }
  const finderAt = (ox: number, oy: number) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const ring = y === 0 || y === 6 || x === 0 || x === 6;
        const core = y >= 2 && y <= 4 && x >= 2 && x <= 4;
        m[oy + y][ox + x] = ring || core;
      }
    }
    // light separator ring around each finder
    for (let i = -1; i <= 7; i++) {
      const edges: [number, number][] = [];
      if (oy > 0) edges.push([oy - 1, ox + i], [oy + 7, ox + i]);
      if (ox > 0) edges.push([oy + i, ox - 1], [oy + i, ox + 7]);
      edges.forEach(([yy, xx]) => {
        if (yy >= 0 && yy < n && xx >= 0 && xx < n && !ringOnly(yy, xx, ox, oy)) m[yy][xx] = false;
      });
    }
    function ringOnly(yy: number, xx: number, ox: number, oy: number): boolean {
      return yy >= oy && yy <= oy + 6 && xx >= ox && xx <= ox + 6;
    }
  };
  finderAt(0, 0);
  finderAt(14, 0);
  finderAt(0, 14);
  return m;
}

function QrVisual() {
  const matrix = pseudoMatrix();
  return (
    <svg viewBox="0 0 23 23" className="h-40 w-40 rounded-tile-md bg-card p-1.5" role="img" aria-label="Barcode to scan with your authenticator app (demo)">
      {matrix.map((row, y) =>
        row.map((on, x) =>
          on ? <rect key={`${x}-${y}`} x={x + 1} y={y + 1} width={1} height={1} fill="currentColor" /> : null
        )
      )}
    </svg>
  );
}

export default function TwoFactorSetupPage() {
  return (
    <AuthShellLayout>
      <div className="grid gap-3 md:grid-cols-12 md:gap-4">
        <Tile
          tint="card"
          className="bento-in col-span-12 p-6 md:col-span-8 md:p-8"
          style={bentoDelay(0)}
        >
          <AuAuthHeading
            eyebrow="Account security"
            title="Two-factor setup"
            sub="Add an authenticator app — Google Authenticator, Authy or 1Password all speak TOTP. Ten one-time recovery codes seal the deal."
          />
          <div className="mt-8">
            <AuSetupWorkflow qr={<QrVisual />} />
          </div>
        </Tile>

        <div className="col-span-12 flex flex-col gap-3 md:col-span-4">
          <Tile tint="sky" className="bento-in p-6" style={bentoDelay(1)}>
            <p className="text-2xs font-semibold tracking-widest text-ink-faint uppercase">
              Why TOTP first
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-ink">
              Codes rotate every 30 seconds
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-soft">
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"Phone-number independence: SIM swaps cannot intercept an app-bound code."}
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"The shared secret lives only on your device and here — encrypted at rest like every credential."}
              </li>
              <li className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-pill bg-accent" />
                {"Gets you last: cashier pressure and phoned-in support tricks fail against TOTP."}
              </li>
            </ul>
          </Tile>

          <Tile tint="warn" className="bento-in p-6" style={bentoDelay(2)}>
            <AuAlert tone="warn" title="Recovery codes are a one-time gate">
              {"Store them before finishing setup. Once you continue past this page, the codes are never shown again — regeneration forces the app to re-enroll."
              }
            </AuAlert>
          </Tile>
        </div>
      </div>
    </AuthShellLayout>
  );
}

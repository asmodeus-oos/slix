/* PAGE-086 done — /admin/auth/break-glass */

import { AcAuthSplit, AcAuthStrip } from "@/components/admin-catalog/AcAuthShell";
import { AcAuthBreakGlass } from "@/components/admin-catalog/AcAuthBreakGlass";

export const metadata = { title: "Break-glass access" };

export default function AdminBreakGlassPage() {
  return (
    <>
      <AcAuthStrip verification="Two-officer runway — emergency grant only, always has a dry-run paper trail" />
      <AcAuthSplit
        aside={
          <>
            <div>
              <p className="mb-1 text-2xs font-semibold tracking-widest text-ink-faint uppercase">
                Emergency lane · dual control
              </p>
              <p className="font-display text-lg font-bold text-ink">When the normal lanes burn</p>
              <p className="mt-2 text-sm text-ink-soft">
                Identity provider outage, KMS partition or a total catalog freeze — break-glass is
                the designed-for-disaster door, not a shortcut past a queue.
              </p>
            </div>
            <ul className="space-y-3">
              {[
                { t: "Shamir shards 2-of-3", b: "Each officer holds one key shard offline; no one can act alone." },
                { t: "15-minute window", b: "Hard ceiling. Extending means fresh justification plus a second quorum." },
                { t: "Post-incident review", b: "Automatic diff of every action within the window lands in the incident report." },
              ].map((r) => (
                <li key={r.t} className="rounded-tile-md bg-blush p-4">
                  <p className="text-[13px] font-semibold text-ink">{r.t}</p>
                  <p className="mt-0.5 text-xs text-ink-soft">{r.b}</p>
                </li>
              ))}
            </ul>
          </>
        }
      >
        <AcAuthBreakGlass />
      </AcAuthSplit>
    </>
  );
}

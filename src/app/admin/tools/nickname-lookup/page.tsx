/* PAGE-117 done — /admin/tools/nickname-lookup */

import { Book, User } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { NICKNAME_BOOK, NICKNAME_RATE } from "@/components/admin-ops/admin-data";
import { NicknameTool } from "./nickname-tool";

export const metadata = { title: "Nickname lookup" };

export default function AdminNicknameLookupPage() {
  return (
    <AdminShell
      title="Nickname lookup"
      subtitle="Resolve a game + player ID to a display name before dispatch — cache-aware."
      actions={
        <>
          <Badge tone={NICKNAME_RATE.used >= NICKNAME_RATE.limit ? "danger" : "neutral"} className="tnum">
            {NICKNAME_RATE.used + 0}/{NICKNAME_RATE.limit} per {NICKNAME_RATE.windowMin} min
          </Badge>
          <Badge tone="accent">{NICKNAME_RATE.cacheHitRatio}% cache hit</Badge>
        </>
      }
    >
      <NicknameTool book={NICKNAME_BOOK} rate={{ used: NICKNAME_RATE.used, limit: NICKNAME_RATE.limit, windowMin: NICKNAME_RATE.windowMin }} />

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="flex items-start gap-2 rounded-tile bg-card-muted p-4 text-[13px] text-ink-soft">
          <Book className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
          <p>
            Player book entries are authoritative for known IDs (shown with <strong className="text-ink">book</strong> +
            verified timestamp). Unknown IDs fall through to a live provider call, then cache for 300 s.
          </p>
        </div>
        <div className="flex items-start gap-2 rounded-tile bg-card-muted p-4 text-[13px] text-ink-soft">
          <User className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
          <p>
            Rate limit protects upstream matchPlayer/getNickname endpoints. Cache hits never consume quota;
            misses share a 60/hour token bucket across all operator desks.
          </p>
        </div>
      </div>
    </AdminShell>
  );
}

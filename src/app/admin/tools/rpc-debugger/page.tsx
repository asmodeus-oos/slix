/* PAGE-121 done — /admin/tools/rpc-debugger */

import { Gamepad, ShieldCheck, Zap } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { RPC_TEMPLATES } from "@/components/admin-ops/admin-data";
import { RpcConsole } from "./rpc-console";

export const metadata = { title: "RPC debugger" };

export default function AdminRpcDebuggerPage() {
  return (
    <AdminShell
      title="RPC debugger"
      subtitle="Hand-run supplier payloads — masked transport, sandbox responses, zero secret logging."
      actions={
        <>
          <Badge tone="warn">sandbox only</Badge>
          <Badge tone="neutral">{RPC_TEMPLATES.length} templates</Badge>
        </>
      }
    >
      <RpcConsole templates={RPC_TEMPLATES} />

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="flex items-start gap-2 rounded-tile bg-card-muted p-4 text-[13px] text-ink-soft">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />
          <p>
            Auth fields marked <strong className="text-ink">secret</strong> (sign, token, secretKey, envelope_key)
            are injected server-side at send time and shown as redacted in both panes. Response mocking keeps the
            transport maskable.
          </p>
        </div>
        <div className="flex items-start gap-2 rounded-tile bg-card-muted p-4 text-[13px] text-ink-soft">
          <Gamepad className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
          <p>
            Timestamp fields run a ±60 s anti-replay window over MD5/HMAC signatures — send fails closed if the
            clock drifts. Never log secrets: request bodies are masked before any write to trace storage.
          </p>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-2 text-2xs text-ink-faint">
        <Zap className="size-3.5" aria-hidden />
        Latency chips reflect each supplier&apos;s p50 from telemetry; offline providers answer 503 with retry-after.
      </p>
    </AdminShell>
  );
}

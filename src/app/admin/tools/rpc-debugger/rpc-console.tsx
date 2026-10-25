"use client";

/* rpc-console.tsx — supplier tabs, editable template fields, raw JSON panes (demo). */

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StateChip } from "@/components/admin-ops/dense-table";
import { SUPPLIER_NAMES, SUPPLIERS, type RpcTemplate } from "@/components/admin-ops/admin-data";

/* Deterministic demo latency per supplier (telemetry p50s as strings). */
const DEMO_LATENCY: Record<string, string> = {
  smileone: "214 ms", unipin: "892 ms", codashop: "171 ms", razergold: "0 ms · 503", vaultdirect: "22 ms",
};

export function RpcConsole({ templates }: { templates: RpcTemplate[] }) {
  const [active, setActive] = useState(templates[0]?.supplier ?? "smileone");
  const [values, setValues] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<RpcTemplate | null>(null);

  const template = templates.find((t) => t.supplier === active)!;
  const sup = SUPPLIERS.find((s) => s.id === active)!;
  const online = sup.status !== "offline";

  const requestJson = useMemo(() => {
    const payload: Record<string, string> = {};
    for (const f of template.fields) {
      payload[f.key] = values[`${template.supplier}:${f.key}`] ?? f.sample;
    }
    return JSON.stringify(payload, null, 2);
  }, [template, values]);

  const setField = (key: string, v: string) =>
    setValues((prev) => ({ ...prev, [`${template.supplier}:${key}`]: v }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Supplier">
        {templates.map((t) => (
          <button
            key={t.supplier}
            type="button"
            role="tab"
            aria-selected={t.supplier === active}
            onClick={() => { setActive(t.supplier); setSent(null); }}
            className="cursor-pointer"
          >
            <Badge tone={t.supplier === active ? "accent" : "neutral"}>{SUPPLIER_NAMES[t.supplier]}</Badge>
          </button>
        ))}
      </div>

      <div className="rounded-tile bg-card p-5 shadow-tile">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <div>
            <h2 className="font-mono text-sm font-semibold text-ink">
              <Badge tone="neutral" className="mr-1">{template.verb}</Badge>
              {template.endpoint}
            </h2>
            <p className="text-[13px] text-ink-soft">{template.note}</p>
          </div>
          <StateChip state={online ? "healthy" : "open"} />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <h3 className="mb-2 text-2xs font-semibold uppercase tracking-wider text-ink-soft">Template fields</h3>
            <div className="space-y-3">
              {template.fields.map((f) => (
                <label key={f.key} className="flex flex-col gap-1">
                  <span className="flex items-baseline justify-between text-sm font-medium text-ink-soft">
                    <span className="font-mono">{f.key}</span>
                    {f.secret && <Badge tone="danger">secret · masked</Badge>}
                  </span>
                  {f.secret ? (
                    <input
                      value={values[`${template.supplier}:${f.key}`] ?? f.sample}
                      type="password"
                      readOnly
                      onChange={(e) => setField(f.key, e.target.value)}
                      className="h-9 w-full rounded-tile-md border border-line bg-card px-3 font-mono text-[13px] text-ink-faint"
                    />
                  ) : (
                    <input
                      value={values[`${template.supplier}:${f.key}`] ?? f.sample}
                      onChange={(e) => setField(f.key, e.target.value)}
                      className="h-9 w-full rounded-tile-md border border-line bg-card px-3 font-mono text-[13px] text-ink focus-visible:border-accent focus-visible:outline-hidden"
                    />
                  )}
                  <span className="text-2xs text-ink-faint">{f.note}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-2xs font-semibold uppercase tracking-wider text-ink-soft">Request body (masked)</h3>
                <Badge tone="accent" className="tnum">{DEMO_LATENCY[template.supplier]}</Badge>
              </div>
              <pre className="max-h-56 overflow-auto rounded-tile-md bg-card-muted p-3 font-mono text-2xs leading-relaxed text-ink" aria-label="Request JSON">
                {requestJson}
              </pre>
            </div>
            <div>
              <h3 className="mb-2 text-2xs font-semibold uppercase tracking-wider text-ink-soft">Response (mocked)</h3>
              <pre
                className={`max-h-56 overflow-auto rounded-tile-md p-3 font-mono text-2xs leading-relaxed ${online ? "bg-sage text-ink" : "bg-blush text-danger"}`}
                aria-label="Response JSON"
              >
                {sent === template
                  ? template.mockResponse
                  : `sandbox dry-run\n// ${online ? "press Send to preview the response" : "provider offline — retry-after 3600"}`}
              </pre>
            </div>
            <Button size="sm" onClick={() => setSent(template)} disabled={!online}>
              {online ? "Send (sandbox)" : "Send disabled — circuit OPEN"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

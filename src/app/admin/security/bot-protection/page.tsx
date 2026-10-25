/* PAGE-142 done — /admin/security/bot-protection */

import { Bot, Fingerprint, Shield, ShieldCheck, Eye } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd, AhLegend } from "@/components/admin-heat/ah-ui";
import { AhBotConfigForm } from "@/components/admin-heat/ah-forms";
import { AhBotToday, AhBotLimits, AhBotConfig, ahNum } from "@/components/admin-heat/admin-data";

export const metadata = { title: "Bot protection" };

/* Honeypot & bot mitigation control — Turnstile, honeypot inputs, fingerprint
   entropy flooring and rate-limit scopes that stop scalper bots before they
   reach inventory. DevOps-facing config page with edge push semantics.        */

const limitActionTone = {
  challenge: "accent",
  block: "danger",
  allow: "neutral",
} as const;

const limitToneColor = {
  accent: "var(--accent)",
  danger: "var(--danger)",
  neutral: "var(--line)",
} as const;

export default function BotProtectionPage() {
  const hottest = [...AhBotLimits].sort((a, b) => b.hits24h - a.hits24h)[0];

  return (
    <AdminShell
      title="Bot protection"
      subtitle="Honeypot & bot mitigation — Turnstile, invisible honeyfields, fingerprint rules against scalper bots"
      actions={
        <Badge tone="ok" dot={false}>
          <ShieldCheck className="size-3" aria-hidden />
          edge in sync
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AhKpi
            label="Bots blocked (24h)"
            value={ahNum(AhBotToday.botsBlocked)}
            hint="requests stopped pre-checkout"
          />
          <AhKpi label="Human pass rate" value={`${String(AhBotToday.humanPassRate)} %`} hint="genuine users through" />
          <AhKpi label="Shadow bans issued" value={ahNum(AhBotToday.shadowBans)} hint="30-day silent traps" />
          <AhKpi label="Quiz pass rate" value={`${String(AhBotToday.quizPassRate)} %`} hint="step-up challenges solved" />
        </div>

        {/* Config island + rate scopes */}
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <AhCard
              title="Mitigation controls"
              icon={<Bot className="size-4" />}
              note="cloudflare turnstile · honeypot · entropy"
            >
              <AhBotConfigForm
                rows={AhBotConfig.map((r) => ({ control: r.control, detail: r.detail, state: r.state }))}
              />
            </AhCard>
          </div>

          <div className="space-y-3 lg:col-span-7">
            <AhTableWrap label="Rate limit scopes">
              <thead>
                <tr>
                  <AhTh>Scope</AhTh>
                  <AhTh>Steady limit</AhTh>
                  <AhTh>Burst</AhTh>
                  <AhTh align="end">On breach</AhTh>
                  <AhTh align="end">Hits 24h</AhTh>
                </tr>
              </thead>
              <tbody>
                {AhBotLimits.map((l) => (
                  <tr key={l.scope}>
                    <AhTd>
                      <span className="text-[13px] font-semibold text-ink">{l.scope}</span>
                    </AhTd>
                    <AhTd>
                      <span className="tnum font-mono text-xs text-ink-soft">{l.limit}</span>
                    </AhTd>
                    <AhTd>
                      <span className="tnum font-mono text-2xs text-ink-faint">{l.burst}</span>
                    </AhTd>
                    <AhTd align="end">
                      <Badge tone={limitActionTone[l.action]} dot={false}>
                        {l.action}
                      </Badge>
                    </AhTd>
                    <AhTd align="end">
                      <span className="text-[13px] font-semibold text-ink">{ahNum(l.hits24h)}</span>
                    </AhTd>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <AhTd className="border-b-0 pt-3" align="start">
                    <span className="text-2xs text-ink-faint">
                      Hottest scope: <strong className="text-ink-soft">{hottest.scope}</strong> —{" "}
                      {ahNum(hottest.hits24h)} edge hits, all inside quota. Zero origin leaks recorded.
                    </span>
                  </AhTd>
                </tr>
              </tfoot>
            </AhTableWrap>

            <AhLegend
              items={[
                { label: "challenge — step-up quiz served", color: limitToneColor.accent },
                { label: "block — hard reject at edge", color: limitToneColor.danger },
                { label: "allow — metered, no friction", color: limitToneColor.neutral },
              ]}
            />
          </div>
        </div>

        {/* Defense layers */}
        <div className="grid gap-3 lg:grid-cols-3">
          <AhCard title="Honeypot mechanics" icon={<Eye className="size-4" />} note="invisible fields">
            <ul className="space-y-2 text-[13px] text-ink-soft">
              <li>Three decoy inputs mirror real field names; only crawlers fill them — display hides them via clip, not <span className="font-mono text-xs">display:none</span>.</li>
              <li>A honeypot fill is grounds alone: 30-day silent shadow ban, order flow stays visible but never confirms.</li>
              <li>Traps rotate field names weekly; the rotation itself is logged to the SIEM stream (page 141).</li>
            </ul>
          </AhCard>

          <AhCard title="Fingerprint entropy floor" icon={<Fingerprint className="size-4" />} note="min 22 bits">
            <ul className="space-y-2 text-[13px] text-ink-soft">
              <li>Canvas, audio, font and WebGL fingerprints are hashed client-side; only the digest travels — raw traits never leave the device.</li>
              <li>Entropy under 22 bits (headless, spoofed UA congruence failures) triggers the step-up quiz before payment init.</li>
              <li>Six attempts from one low-entropy digest in 24 h promotes the digest to the blacklist engine (page 137).</li>
            </ul>
          </AhCard>

          <AhCard title="Turnstile posture" icon={<Shield className="size-4" />} note="invisible then visible">
            <ul className="space-y-2 text-[13px] text-ink-soft">
              <li>Invisible mode on first checkout attempt; anything scoring 0.5 or lower re-runs visibly on retry.</li>
              <li>Failure loops beyond three visible challenges drop the session into quarantine for 15 minutes.</li>
              <li>Site keys rotate per-region; a stale key reject is rate-neutral and tells the client to refetch.</li>
            </ul>
          </AhCard>
        </div>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            The goal is <strong className="text-ink">friction asymmetry</strong>: scalper farms pay in seconds of latency and
            entropy checks, humans pay nothing unless the quiz fires. Turn every control off and inventory still sells —
            just first-come-first-served to the fastest bot. Push changes during traffic troughs; the edge validates the
            new config against a shadow run for five minutes before it binds.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}

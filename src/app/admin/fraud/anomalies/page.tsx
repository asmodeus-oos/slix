/* PAGE-139 done — /admin/fraud/anomalies */

import { Activity, Eye, Ban, ListChecks } from "@/components/icon";
import { AdminShell } from "@/components/admin/admin-shell";
import { Tile } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { AhKpi, AhCard, AhTableWrap, AhTh, AhTd, AhMeter } from "@/components/admin-heat/ah-ui";
import { AhScatter } from "@/components/admin-heat/ah-charts";
import { AhAnomalies, ahUsd, ahNum } from "@/components/admin-heat/admin-data";

export const metadata = { title: "Anomaly detection" };

/* Heuristic anomaly reports: unusual spend/velocity patterns the rule chain
   cannot cleanly classify. Scatter = spend/min vs players/min; tone = outlier
   score band. Cleared cases stay visible for the false-positive audit trail. */

const maxPlayers = Math.max(...AhAnomalies.map((a) => a.playersPerMin));
const maxSpend = Math.max(...AhAnomalies.map((a) => a.spendPerMinCents));

const statusTone = { new: "accent", investigate: "warn", cleared: "neutral" } as const;

const scoreTone = (s: number) => (s >= 85 ? "var(--danger)" : s >= 60 ? "var(--warn)" : "var(--ok)");
const openCases = AhAnomalies.filter((a) => a.status !== "cleared");

export default function AnomaliesPage() {
  return (
    <AdminShell
      title="Anomaly detection"
      subtitle="Heuristic outlier detection — spend bursts, player farming, impossible hour-of-day patterns"
      actions={
        <Badge tone="warn" dot={false}>
          {openCases.length} open cases
        </Badge>
      }
    >
      <div className="space-y-4">
        {/* KPI strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AhKpi label="Open cases" value={String(openCases.length)} hint="new + investigating of 6 detected" />
          <AhKpi label="Peak outlier score" value={String(Math.max(...AhAnomalies.map((a) => a.score)))} hint="≥ 85 auto-paused the rail" />
          <AhKpi
            label="Peak spend burst"
            value={`${ahUsd(Math.max(...AhAnomalies.map((a) => a.spendPerMinCents)))}/min`}
            hint="case AN-771 — 15 PUBG UIDs"
          />
          <AhKpi label="False-positive rate" value="17%" deltaPct={-3.8} inverse hint="cleared ÷ total, 30d" />
        </div>

        <div className="grid gap-3 lg:grid-cols-12">
          {/* Scatter */}
          <AhCard
            title="Burst map — spend per minute vs players per minute"
            note="dot tone = outlier score"
            icon={<Activity className="size-4" />}
            className="lg:col-span-7"
          >
            <div className="h-48">
              <AhScatter
                height={190}
                pts={AhAnomalies.map((a) => ({
                  x: a.playersPerMin / maxPlayers,
                  y: a.spendPerMinCents / maxSpend,
                  r: 2 + (a.score / 100) * 3.2,
                  tone: a.score >= 85 ? "danger" : a.score >= 60 ? "warn" : "ok",
                }))}
              />
            </div>
            <p className="mt-1.5 text-2xs text-ink-faint">
              X — players/min (max {ahNum(maxPlayers)}) · Y — spend/min (max {ahUsd(maxSpend)}) · dot size grows with outlier score
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-2xs text-ink-soft">
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-pill" style={{ backgroundColor: "var(--danger)" }} aria-hidden />score ≥ 85</span>
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-pill" style={{ backgroundColor: "var(--warn)" }} aria-hidden />60–84</span>
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-pill" style={{ backgroundColor: "var(--ok)" }} aria-hidden />&lt; 60</span>
            </div>
          </AhCard>

          {/* Detection heuristics */}
          <AhCard title="Detection heuristics" icon={<ListChecks className="size-4" />} note="score band drivers" className="lg:col-span-5">
            <ul className="space-y-2.5 text-[13px] text-ink-soft">
              <li className="flex items-start gap-2">
                <Eye className="mt-0.5 size-3.5 shrink-0 text-danger" aria-hidden />
                <span>One card fanning into many target UIDs in a tight window — the classic farming ring, hammered into gift mode.</span>
              </li>
              <li className="flex items-start gap-2">
                <Ban className="mt-0.5 size-3.5 shrink-0 text-warn" aria-hidden />
                <span>Failed-auth clusters followed by one large capture — card testing finishing with a big hit before the cycle rolls.</span>
              </li>
              <li className="flex items-start gap-2">
                <Activity className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
                <span>Impossible hour-of-day bursts — 11 transactions at 03:14 from a flat wallet is rarely organic.</span>
              </li>
            </ul>
            <p className="mt-3 rounded-tile-md bg-card-muted px-3.5 py-3 text-2xs leading-relaxed text-ink-faint" role="note">
              Scores ≥ 85 pause the source rail automatically; 60–84 land in the review queue; anything else trails for
              tuning only.
            </p>
          </AhCard>
        </div>

        {/* Case table */}
        <AhTableWrap label="Anomaly case register">
          <thead>
            <tr>
              <AhTh>Case</AhTh>
              <AhTh>Pattern</AhTh>
              <AhTh>Sample</AhTh>
              <AhTh align="end">Score</AhTh>
              <AhTh align="end">Spend/min</AhTh>
              <AhTh align="end">Players/min</AhTh>
              <AhTh align="end">Since</AhTh>
              <AhTh align="end">Status</AhTh>
            </tr>
          </thead>
          <tbody>
            {[...AhAnomalies].sort((a, b) => b.score - a.score).map((a) => (
              <tr key={a.id} className={a.status === "cleared" ? "opacity-60" : ""}>
                <AhTd>
                  <span className="tnum font-mono font-semibold text-ink">{a.id}</span>
                  <span className="block tnum text-2xs text-ink-faint">{a.since}</span>
                </AhTd>
                <AhTd>
                  <span className="block max-w-56 truncate font-semibold text-ink" title={a.pattern}>{a.pattern}</span>
                </AhTd>
                <AhTd>
                  <span className="tnum max-w-40 truncate font-mono text-2xs text-ink-faint" title={a.sample}>{a.sample}</span>
                </AhTd>
                <AhTd align="end">
                  <div className="flex items-center justify-end gap-2">
                    <span className="tnum font-mono font-bold text-ink">{a.score}</span>
                    <div className="w-16">
                      <AhMeter value={a.score} color={scoreTone(a.score)} height={4} label={`outlier score ${a.score}`} />
                    </div>
                  </div>
                </AhTd>
                <AhTd align="end" className="font-mono">
                  {ahUsd(a.spendPerMinCents)}
                </AhTd>
                <AhTd align="end">{ahNum(a.playersPerMin)}</AhTd>
                <AhTd align="end">
                  <Badge tone={statusTone[a.status]} dot={false}>
                    {a.status}
                  </Badge>
                </AhTd>
              </tr>
            ))}
          </tbody>
        </AhTableWrap>

        <Tile tint="sage" className="p-4">
          <p className="text-xs text-ink-soft">
            Anomaly health is independent of the deterministic V-rules (page 136) — the engine correlates session stream and
            wallet top-up logs. Escalate an outlier to a blacklist entry (page 137) only after a human confirms the pattern;
            premature bans train resellers around it.
          </p>
        </Tile>
      </div>
    </AdminShell>
  );
}

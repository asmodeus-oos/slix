"use client";

import { useState } from "react";
import { Globe, Refresh } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tile } from "@/components/ui/tile";
import type { GameMeta, SitemapSection } from "./ag-demo";
import { GAME_META, SEO_GLOBAL, SITEMAP_SECTIONS, timeAgo } from "./ag-demo";

/* PAGE-149 — dynamic SEO, meta tags & sitemap manager.
   Sitemap run-strip uses a deterministic step ladder (no timers beyond
   the interval; final state is pure). JSON-LD preview is generated.        */

const STEPS = [
  "Crawling storefront routes…",
  "Diffing against cached sitemap…",
  "Assigning changefreq / priority…",
  "Validating canonical URLs…",
  "Writing sitemap.xml + sitemap-games.xml…",
  "Pinging search consoles…",
  "Done — sitemap regenerated",
];

function jsonLdFor(g: GameMeta): string {
  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@type": "Game",
      name: g.title.replace(/ — instant delivery \| Slix$/, ""),
      description: g.description,
      applicationCategory: "GameApplication",
      url: `${SEO_GLOBAL.canonicalBase}/game/${g.slug}`,
      offers: {
        "@type": "Offer",
        availability: "https://schema.org/InStock",
        priceCurrency: "USD",
        url: `${SEO_GLOBAL.canonicalBase}/topup/${g.slug}`,
      },
      publisher: { "@type": "Organization", name: "Slix", url: SEO_GLOBAL.canonicalBase },
    },
    null,
    2
  );
}

export function AgSeoManager() {
  const [sections, setSections] = useState<SitemapSection[]>(SITEMAP_SECTIONS);
  const [gameRows, setGameRows] = useState<GameMeta[]>(GAME_META);
  const [selected, setSelected] = useState<string>(GAME_META[0].slug);
  const [runStep, setRunStep] = useState<number | null>(null);

  const running = runStep !== null;
  const current = gameRows.find((g) => g.slug === selected) ?? gameRows[0];

  const startRegen = () => {
    if (running) return;
    setRunStep(0);
    const timer = window.setInterval(() => {
      setRunStep((s) => {
        const next = (s ?? 0) + 1;
        if (next >= STEPS.length) {
          window.clearInterval(timer);
          setSections((prev) => prev.map((sec) => ({ ...sec, lastBuildMin: 0 })));
          return null;
        }
        return next;
      });
    }, 700);
  };

  const totalUrls = sections.reduce((s, sec) => s + (sec.enabled ? sec.urls : 0), 0);

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,400px)]">
      {/* ── Left: sitemap sections + per-game meta editor ── */}
      <div className="flex flex-col gap-4">
        <Tile tint="card" className="overflow-hidden border border-line">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink">
              <Globe className="size-4" aria-hidden /> Sitemap sections
            </h2>
            <span className="tnum text-2xs text-ink-soft">{totalUrls.toLocaleString("en-US")} URLs in index</span>
          </div>

          {/* run-strip */}
          <div className="border-b border-line px-4 py-3">
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={startRegen} disabled={running}>
                <Refresh className={running ? "size-3.5 animate-spin" : "size-3.5"} aria-hidden />
                {running ? "Regenerating…" : "Regenerate sitemap"}
              </Button>
              {runStep !== null && (
                <p role="status" className="text-2xs font-semibold text-accent">
                  {STEPS[runStep]}
                </p>
              )}
              {runStep === null && sections[0].lastBuildMin === 0 && (
                <p className="tnum text-2xs font-semibold text-ok">Last run: just now · {totalUrls.toLocaleString("en-US")} URLs written</p>
              )}
            </div>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-pill bg-card-muted"
              role="progressbar"
              aria-label="Sitemap regeneration progress"
              aria-valuemin={0}
              aria-valuemax={STEPS.length}
              aria-valuenow={runStep ?? 0}
            >
              <div
                className={`h-full rounded-pill bg-accent transition-all duration-700 ease-expo ${running ? "" : "w-full"}`}
                style={{ width: `${running ? ((runStep ?? 0) / STEPS.length) * 96 + 4 : 100}%` }}
              />
            </div>
          </div>

          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Sitemap sections table">
            <table className="w-full min-w-[560px] text-[13px]">
              <caption className="sr-only">Sitemap sections with URL counts and inclusion toggles</caption>
              <thead>
                <tr className="text-start text-2xs uppercase tracking-widest text-ink-faint">
                  <th scope="col" className="px-4 py-2 text-start font-semibold">Section</th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">URLs</th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">Last built</th>
                  <th scope="col" className="px-3 py-2 text-center font-semibold">In sitemap</th>
                </tr>
              </thead>
              <tbody>
                {sections.map((s) => (
                  <tr key={s.path} className="h-11 border-b border-line/60 last:border-0 hover:bg-card-muted/60">
                    <td className="px-4 py-2">
                      <code className="tnum font-mono text-xs font-semibold text-ink">{s.path}</code>
                      <p className="text-2xs text-ink-faint">{s.label}</p>
                    </td>
                    <td className="tnum px-3 py-2 text-ink-soft">{s.urls.toLocaleString("en-US")}</td>
                    <td className="tnum px-3 py-2 text-ink-soft">{timeAgo(s.lastBuildMin)}</td>
                    <td className="px-3 py-2">
                      <div className="flex justify-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={s.enabled}
                          aria-label={`Include ${s.path} in the sitemap`}
                          onClick={() => setSections((prev) => prev.map((x) => (x.path === s.path ? { ...x, enabled: !x.enabled } : x)))}
                          className={`relative h-6 w-11 cursor-pointer rounded-pill border border-line transition-colors ${s.enabled ? "bg-ok" : "bg-card-muted"}`}
                        >
                          <span
                            aria-hidden
                            className={`absolute top-0.5 size-4.5 rounded-pill bg-canvas shadow-tile transition-transform ${s.enabled ? "translate-x-5.5" : "translate-x-0.5"}`}
                          />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Tile>

        <Tile tint="card" className="overflow-hidden border border-line">
          <div className="border-b border-line px-4 py-3">
            <h2 className="font-display text-base font-bold text-ink">Per-game meta editor</h2>
            <p className="text-2xs text-ink-faint">Title tags, descriptions, OG images and Game JSON-LD toggles</p>
          </div>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Per-game meta table">
            <table className="w-full min-w-[680px] text-[13px]">
              <caption className="sr-only">Per-game SEO meta rows</caption>
              <thead>
                <tr className="text-start text-2xs uppercase tracking-widest text-ink-faint">
                  <th scope="col" className="px-4 py-2 text-start font-semibold">Game</th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">Meta editor</th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">OG image</th>
                  <th scope="col" className="px-3 py-2 text-center font-semibold">JSON-LD</th>
                </tr>
              </thead>
              <tbody>
                {gameRows.map((g) => (
                  <tr
                    key={g.slug}
                    className={`border-b border-line/60 last:border-0 ${g.slug === selected ? "bg-accent-soft/40" : "hover:bg-card-muted/60"}`}
                  >
                    <td className="h-11 px-4 py-2">
                      <button
                        type="button"
                        onClick={() => setSelected(g.slug)}
                        className="cursor-pointer text-start font-display font-bold text-ink hover:text-accent"
                        aria-pressed={g.slug === selected}
                      >
                        {g.slug}
                      </button>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-col gap-1 py-1.5">
                        <input
                          aria-label={`Title tag for ${g.slug}`}
                          value={g.title}
                          onChange={(e) => setGameRows((prev) => prev.map((x) => (x.slug === g.slug ? { ...x, title: e.target.value } : x)))}
                          className="h-9 w-full min-w-64 cursor-text rounded-pill border border-line bg-card px-3 text-xs text-ink focus-visible:border-accent focus-visible:outline-hidden"
                        />
                        <input
                          aria-label={`Meta description for ${g.slug}`}
                          value={g.description}
                          onChange={(e) => setGameRows((prev) => prev.map((x) => (x.slug === g.slug ? { ...x, description: e.target.value } : x)))}
                          className="h-9 w-full min-w-64 cursor-text rounded-pill border border-line bg-card px-3 text-xs text-ink-soft focus-visible:border-accent focus-visible:outline-hidden"
                        />
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <span className="size-8 shrink-0 rounded-tile-md bg-sand border border-line" aria-hidden />
                        <code className="tnum max-w-40 truncate font-mono text-2xs text-ink-soft">{g.ogImage}</code>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex justify-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={g.jsonLd}
                          aria-label={`Emit Game JSON-LD for ${g.slug}`}
                          onClick={() => setGameRows((prev) => prev.map((x) => (x.slug === g.slug ? { ...x, jsonLd: !x.jsonLd } : x)))}
                          className={`relative h-6 w-11 cursor-pointer rounded-pill border border-line transition-colors ${g.jsonLd ? "bg-ok" : "bg-card-muted"}`}
                        >
                          <span
                            aria-hidden
                            className={`absolute top-0.5 size-4.5 rounded-pill bg-canvas shadow-tile transition-transform ${g.jsonLd ? "translate-x-5.5" : "translate-x-0.5"}`}
                          />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Tile>
      </div>

      {/* ── Right: JSON-LD preview + global strings ── */}
      <div className="flex flex-col gap-4">
        <Tile tint="card" className="overflow-hidden border border-line p-5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-ink">JSON-LD preview · {current.slug}</h2>
            <Badge tone={current.jsonLd ? "ok" : "neutral"}>{current.jsonLd ? "emitting" : "suppressed"}</Badge>
          </div>
          {current.jsonLd ? (
            <pre
              className="max-h-96 overflow-auto rounded-tile-md bg-card-muted p-3 font-mono text-2xs leading-relaxed text-ink"
              tabIndex={0}
              aria-label={`JSON-LD structured data for ${current.slug}`}
            >
              {jsonLdFor(current)}
            </pre>
          ) : (
            <p className="rounded-tile-md bg-warn-soft px-3 py-3 text-2xs text-warn">
              JSON-LD suppressed for {current.slug} — search engines fall back to the meta description.
            </p>
          )}
        </Tile>

        <Tile tint="sand" className="border border-line p-5">
          <h2 className="font-display text-base font-bold text-ink">Global strings</h2>
          <dl className="mt-3 flex flex-col gap-2 text-[13px]">
            {[
              ["Site title", SEO_GLOBAL.siteTitle],
              ["Title template", SEO_GLOBAL.titleTemplate],
              ["Fallback OG", SEO_GLOBAL.fallbackOg],
              ["Canonical base", SEO_GLOBAL.canonicalBase],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-0.5 rounded-tile-md bg-card/70 px-3 py-2">
                <dt className="text-2xs font-semibold uppercase tracking-wide text-ink-soft">{k}</dt>
                <dd className="tnum truncate font-mono text-2xs text-ink" title={v}>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-2xs text-ink-soft">
            OG images are 1200×630 PNG, generated by the compilation pipeline; missing files fall back on
            <code className="tnum px-1 font-mono">/og/default.png</code>.
          </p>
        </Tile>
      </div>
    </div>
  );
}

# Slix — Phased Implementation Roadmap

Source of truth: `/home/vlad/huge_plan.md` (Enterprise Gaming & Digital Currency Ecosystem, 152 production pages, PostgreSQL 16, fulfillment engine, double-entry ledger).
Stack: Next.js 16.4 (App Router, Cache Components, Turbopack) · React 19 · Tailwind v4 · TypeScript strict · PostgreSQL 16 · Redis/BullMQ-ready service layer.

Design direction (user-approved): **KVIST-style bento-grid storefront** (https://demo.codeandchill.store/kvist/) adapted for Slix gaming top-ups, in **both dark and light modes**. Warm paper canvas, Bricolage Grotesque display + Geist/Geist Mono, pastel tile accents, pill buttons, `radius-tile` 1.75rem cards, ease-out-expo motion. See `docs/DESIGN.md` and `src/app/globals.css`.

---

## Phase 0 — Foundation & Design System (DONE this commit)
- [x] Scaffold Next.js 16 app in `/Slix`
- [x] Phased roadmap (`docs/PHASES.md`), design spec (`docs/DESIGN.md`), build conventions (`docs/CONVENTIONS.md`)
- [x] Slix tokens: light + dark semantic palettes (KVIST-derived, OKLCH-checked), type scale, spacing, radii, shadows, motion
- [x] Theme engine: `.dark` class + system default + localStorage + zero-flash inline script
- [x] Primitives: Button, Tile (bento card), Badge, Input, PriceTag, SectionHeader
- [x] Shell: StoreHeader (sticky blur, search, theme toggle, cart badge), StoreFooter, bento grid, container
- [x] PAGE-001 home (bento hero, quick top-up bar, flash deals, trust strip, live ticker)

## Phase 1 — Data Layer & Core Domain (P1) — DONE ✓ gate passed
- [x] DDL `src/db/schema.sql`: auth, catalog, orders (RFC-partitioned), fulfillment (voucher vault + `allocate_digital_voucher` SKIP LOCKED fn), finance (immutable double-entry ledger), fraud, support, cms, audit schemas.
- [x] `deploy/roles.sql`: append-only finance/audit revokes; roles slix_app / slix_worker / slix_readonly / slix_breakglass.
- [x] Seed catalog: PUBG Mobile, Free Fire, CODM, MLBB, Genshin, Roblox, TikTok, Bigo, Steam/Google Play/Apple/Xbox/PSN gift cards + denominations.
- [x] Libs: `ledger.ts` (journal builders + assertBalanced; mixed-currency & fractional rejected, zero lines tolerated), `vault.ts` (AES-256-GCM envelope + HMAC blind index, normalization folded in), `idempotency.ts`, `fraud.ts` (V-01…V-05; CounterStore.incr(key,window,by?) — V-04 accumulates cents), `suppliers.ts` (SupplierGateway + SandboxGateway mocks + routeVia failover walk + pseudoNickname), `fulfillment-worker.ts` (lease/finalize JobStore, MAX_ATTEMPTS=5, backoff ladder, circuit trip, hardOverride, memoryJobStore).
- [x] **Gate green:** `npm test` → 12/12 (ledger invariants, vault roundtrip + blind index, 50 concurrent validations → 1 success, fraud verdicts, idempotency replay/conflict/race).

## Phase 2 — Public Storefront & Discovery (Pages 001–022) — DONE
- [x] All 22 routes incl. /status health board and the SfLegalDoc legal set (/terms /privacy /refund-policy /aml-policy).
- [x] Shared kit src/components/storefront/* (Sf* prefix: PageHero, Crumb, ProductCard, GridSkeleton, Steps, Faq, LegalDoc, StreamingCard, BuyFlow, IdVerify) + cached getters in src/lib/storefront-cache.ts (ISR `use cache` + cacheLife).

## Phase 3 — Top-Up Studios (Pages 023–032)
Parametric `TopUpStudio` engine (player-ID validation states, denomination picker, payment picker, sticky checkout bar) for PUBG UC, Free Fire, CODM, MLBB, Genshin, Roblox, TikTok, Bigo + `/topup/custom-amount` calculator + `/topup/bulk-order` CSV matrix.

## Phase 4 — Cart, Checkout & Live Fulfillment (Pages 033–042)
/cart, cart drawer (?drawer=cart), /checkout/express, /checkout (4-step), /checkout/processing, /orders/[orderNumber]/status (WebSocket-style live stepper), /orders/[orderNumber]/reveal-keys (2FA code reveal), /orders/[orderNumber]/remediation, /cart/recover/[token], /gift/claim/[token].

## Phase 5 — Customer Identity & Security (Pages 043–054) — DONE
- [x] All 12 routes: /auth/login, /auth/register, /auth/verify-email, /auth/forgot-password, /auth/reset-password, /auth/passkey/setup, /account/security/2fa/setup, /auth/2fa/challenge, /auth/device-verify, /auth/callback/[provider], /account/kyc/tier-1, /account/kyc/tier-2.
- [x] Components Au* under src/app/auth/** and src/app/account/{security,kyc}/**; demo contracts: TOTP/recovery accepts 000000 + SLIX-XXXX-XXXX; anti-enumeration copy on forgot/resend; Suspense gates on ?token= / ?status / ?intent / ?preview=1 with AuSkeletonPane fallbacks.

## Phase 6 — Account, Wallet & Loyalty (Pages 055–072) — DONE
- [x] All 18 routes incl. /account/orders/[orderNumber], referrals/assets, cashback, privacy/export+delete, gifts
- [x] Account shell (sidebar + header) in src/components/account/*; demo ledger rows; danger-zone double-confirm pattern.

## Phase 7 — Support & Disputes (Pages 073–082) — DONE
- [x] /support, /support/new-ticket, /support/tickets/[id], /support/disputes/topup, /support/disputes/voucher, /support/live-chat, /kb/[slug], /kb/[slug]/[article], /support/order-lookup, /support/csat/[ticketId]
- [x] Components under src/components/support/* (Sp* prefix); `role="log"` chat transcript; a11y-safe live regions.

## Phase 8 — Admin Zero-Trust Perimeter (Pages 083–089) — DONE
- [x] All 7 /admin/auth/* routes (standalone screens, isolated chrome). Components under src/components/admin-catalog/* (AcAuth*).

## Phase 9 — Admin Catalog (Pages 090–101) — DONE
- [x] All 12 routes; Ac* client islands + ac-reads.ts demo data.

## Phase 10 — Admin Inventory & Suppliers (Pages 102–111) — DONE
- [x] Vault (board/upload/audit/quarantine) + suppliers (routes/balances/telemetry) + alerts + expirations. Ao* components in src/components/admin-ops/* (dense-table, format, admin-data).
- [x] Page-109 ships BOTH: spec fleet route /admin/inventory/suppliers/circuit-breaker + per-supplier drill-down /[name]/circuit-breaker.

## Phase 11 — Admin Orders & Fulfillment (Pages 112–121) — DONE
- [x] Orders console + forensic detail + refund wizard, queue board, override w/ ≥20-char justification gate, batch dry-run, nickname tool, fraud queue, notification re-queue, RPC debugger.

## Phase 12 — Admin Finance & Ledger (Pages 122–134) — DONE
- [x] All 13 routes; Ah* components in src/components/admin-heat/*.

## Phase 13 — Admin Fraud & Compliance (Pages 135–143) — DONE
- [x] All 9 routes (fraud +rules/blacklist/anomalies, compliance kyc/aml/sanctions, security events/bot-protection).

## Phase 14 — Admin Marketing, CMS, RBAC & Telemetry (Pages 144–152) — DONE
- [x] All 9 routes; Ag* components in src/components/admin-growth/* + ag-demo.ts.

## Phase 15 — Verification Gates (DONE)
- [x] Contract check: routes ↔ catalog ↔ DB schema aligned — `catalog.products` (slug/kind/id_pattern/delivery_target_s ↔ CatalogItem), `orders.orders` (order_number SLX-YYYY-NNNNNN + full status enum), `support.tickets` (SP-XXXXXX), `finance.ledger_lines` (amount_cents), `fulfillment.vouchers` state enum ↔ worker states; detail routes centralized in `catalog.detailHrefOf`.
- [x] Static WCAG 2.2 sweep: every real page has exactly one h1 (fixed on /account + 4 legal pages), images have alt, no empty buttons/links; label-wrapped radios/checkboxes verified accessible; viewport themeColor matches tokens exactly — zero raw hex outside tokens (Lighthouse/axe browser pass not runnable in this env — no browser tooling).
- [x] Ledger invariants + voucher concurrency tests: `npm test` 12/12 green.
- [x] Gates: `tsc --noEmit` 0 errors · `eslint` 0 errors / 0 warnings · `next build` exit 0, 337/337 pages prerendered (BUILD_ID `z0mMg7alcNjrhrMTH1IEY5`).
- [x] Broken-link sweep: full-site crawl of production server — 158 URLs, **zero non-200**, zero dead hrefs (fixed wishlist/player-book/order-detail links → `detailHrefOf`).

---
**Page coverage ledger:** 001 ✓ — builders should tick pages here as routes land.

/* ── Slix Ops demo data (huge_plan PAGE-102 … PAGE-121) ───────────────────
   Deterministic in-memory seed for the admin console until the PostgreSQL
   schema (src/db/schema.sql) is wired in Phase 1. Money is integer cents.

   SECURITY CONTRACT (src/lib/vault.ts, src/db/schema.sql):
   Raw voucher payloads NEVER live here or in telemetry. Voucher secrets are
   represented as truncated blind-index previews (code_hmac, 64-char hex).
   Vault states per schema: available | reserved | delivered | quarantined |
   expired | burned. Fulfillment job states: queued | running | retrying |
   needs_manual | dead (+ succeeded for finished rows). ────────────────── */

export type SupplierId = "smileone" | "unipin" | "codashop" | "razergold" | "vaultdirect";
export type CircuitState = "closed" | "open" | "half-open";

export const SUPPLIER_NAMES: Record<SupplierId, string> = {
  smileone: "Smile.One",
  unipin: "UniPin",
  codashop: "Codashop",
  razergold: "RazerGold",
  vaultdirect: "VaultDirect",
};

/* ── Vault stock (PAGE-102) ─────────────────────────────────────────────── */

export interface VaultStockRow {
  sku: string;
  product: string;
  label: string;
  region: string;
  supplier: SupplierId;
  available: number;
  reserved: number;
  delivered: number;
  quarantined: number;
  sellCents: number;
  daysOfSupply: number;
  daysToExpiry: number | null;
}

export const VAULT_STOCK: VaultStockRow[] = [
  { sku: "UC120", product: "PUBG Mobile", label: "120 UC", region: "GLOBAL", supplier: "smileone", available: 1820, reserved: 34, delivered: 51840, quarantined: 0, sellCents: 189, daysOfSupply: 11.4, daysToExpiry: null },
  { sku: "UC325", product: "PUBG Mobile", label: "325 UC", region: "GLOBAL", supplier: "smileone", available: 4120, reserved: 82, delivered: 86310, quarantined: 6, sellCents: 499, daysOfSupply: 23.1, daysToExpiry: null },
  { sku: "UC1800", product: "PUBG Mobile", label: "1,800 UC", region: "GLOBAL", supplier: "smileone", available: 640, reserved: 44, delivered: 30120, quarantined: 0, sellCents: 2499, daysOfSupply: 6.2, daysToExpiry: null },
  { sku: "DD310", product: "Free Fire", label: "310 Diamonds", region: "SEA", supplier: "unipin", available: 3050, reserved: 120, delivered: 62140, quarantined: 12, sellCents: 289, daysOfSupply: 18.9, daysToExpiry: 28 },
  { sku: "DD5600", product: "Free Fire", label: "5,600 Diamonds", region: "SEA", supplier: "unipin", available: 220, reserved: 8, delivered: 12740, quarantined: 0, sellCents: 4299, daysOfSupply: 5.1, daysToExpiry: 28 },
  { sku: "CP880", product: "Call of Duty: Mobile", label: "880 CP", region: "GLOBAL", supplier: "codashop", available: 1520, reserved: 15, delivered: 27890, quarantined: 2, sellCents: 999, daysOfSupply: 14.6, daysToExpiry: null },
  { sku: "MLBD2195", product: "Mobile Legends", label: "2,195 Diamonds", region: "SEA", supplier: "codashop", available: 940, reserved: 22, delivered: 33620, quarantined: 0, sellCents: 2999, daysOfSupply: 20.8, daysToExpiry: 92 },
  { sku: "GC3280", product: "Genshin Impact", label: "3,280 Crystals", region: "GLOBAL", supplier: "razergold", available: 860, reserved: 30, delivered: 25100, quarantined: 8, sellCents: 4999, daysOfSupply: 16.3, daysToExpiry: null },
  { sku: "VP2050", product: "Valorant", label: "2,050 VP", region: "GLOBAL", supplier: "razergold", available: 310, reserved: 12, delivered: 9820, quarantined: 4, sellCents: 1999, daysOfSupply: 4.7, daysToExpiry: 45 },
  { sku: "RBX1700", product: "Roblox", label: "1,700 Robux", region: "GLOBAL", supplier: "vaultdirect", available: 2010, reserved: 51, delivered: 44180, quarantined: 0, sellCents: 1999, daysOfSupply: 26.5, daysToExpiry: null },
  { sku: "STEAM20", product: "Steam Wallet", label: "$20 card", region: "GLOBAL", supplier: "vaultdirect", available: 560, reserved: 88, delivered: 18220, quarantined: 9, sellCents: 2069, daysOfSupply: 9.8, daysToExpiry: 121 },
  { sku: "STEAM50", product: "Steam Wallet", label: "$50 card", region: "GLOBAL", supplier: "vaultdirect", available: 180, reserved: 6, delivered: 8650, quarantined: 0, sellCents: 5099, daysOfSupply: 7.4, daysToExpiry: 121 },
  { sku: "GP25", product: "Google Play", label: "$25 card", region: "GLOBAL", supplier: "vaultdirect", available: 742, reserved: 26, delivered: 21980, quarantined: 3, sellCents: 2569, daysOfSupply: 17.2, daysToExpiry: 63 },
  { sku: "APL50", product: "Apple / iTunes", label: "$50 card", region: "GLOBAL", supplier: "vaultdirect", available: 460, reserved: 18, delivered: 15690, quarantined: 5, sellCents: 5019, daysOfSupply: 13.5, daysToExpiry: 63 },
  { sku: "NFLX50", product: "Netflix", label: "$50 card", region: "GLOBAL", supplier: "vaultdirect", available: 128, reserved: 10, delivered: 7240, quarantined: 0, sellCents: 5079, daysOfSupply: 3.9, daysToExpiry: 17 },
  { sku: "SPOT10", product: "Spotify", label: "$10 eGift", region: "GLOBAL", supplier: "vaultdirect", available: 902, reserved: 12, delivered: 28300, quarantined: 1, sellCents: 1049, daysOfSupply: 21.6, daysToExpiry: null },
  { sku: "NITRO1M", product: "Discord Nitro", label: "Nitro 1 month", region: "GLOBAL", supplier: "vaultdirect", available: 1660, reserved: 40, delivered: 39120, quarantined: 0, sellCents: 999, daysOfSupply: 24.3, daysToExpiry: null },
];

export const VAULT_LOW_STOCK_THRESHOLD = 350;

/* ── Vault audit (PAGE-104) ─────────────────────────────────────────────── */

export type VaultAuditEvent =
  | "voucher.reveal"
  | "voucher.reserved"
  | "voucher.delivered"
  | "vault.import.commit"
  | "vault.import.rollback"
  | "quarantine.release"
  | "quarantine.destroy"
  | "circuit.manual.open"
  | "dashboard.balance.peek"
  | "order.refund.posted"
  | "key.rotation.verified";

export interface VaultAuditRow {
  id: number;
  at: string;
  actor: string;
  event: VaultAuditEvent;
  subject: string;
  batch: string | null;
  hmacShort: string | null;
  orderNumber: string | null;
  keyVersion: string;
  summary: string;
}

export const VAULT_AUDIT: VaultAuditRow[] = [
  { id: 104_218, at: "2026-10-25T10:26:44Z", actor: "admin:mara.wu", event: "quarantine.release", subject: "STEAM20 · GLOBAL", batch: "B-2026-10-03", hmacShort: "a41c7f209b83d1e6", orderNumber: null, keyVersion: "k3", summary: "Release verified against supplier recall notice RZ-2214" },
  { id: 104_217, at: "2026-10-25T10:12:07Z", actor: "system", event: "voucher.delivered", subject: "GP25 · GLOBAL", batch: "B-2026-09-17", hmacShort: "7f0be19c4a2d5c88", orderNumber: "SLX-2026-012486", keyVersion: "k3", summary: "Code sealed → unsealed at point of sale, envelope re-sealed" },
  { id: 104_216, at: "2026-10-25T10:05:31Z", actor: "admin:t.okonkwo", event: "voucher.reveal", subject: "STEAM50 · GLOBAL", batch: "B-2026-09-01", hmacShort: "c93a18f7d64b02ae", orderNumber: "SLX-2026-012479", keyVersion: "k3", summary: "Support reveal under ticket SP-884213, 4-minute TTL" },
  { id: 104_215, at: "2026-10-25T09:58:12Z", actor: "system", event: "dashboard.balance.peek", subject: "smileone", batch: null, hmacShort: null, orderNumber: null, keyVersion: "—", summary: "Balance query OK (200) · 214 ms · no payload logged" },
  { id: 104_214, at: "2026-10-25T09:52:26Z", actor: "system", event: "vault.import.commit", subject: "UC325 · GLOBAL", batch: "B-2026-10-25A", hmacShort: "d520c6ab3f19e470", orderNumber: null, keyVersion: "k3", summary: "1,000 codes sealed AES-256-GCM · 0 duplicates · audit chain OK" },
  { id: 104_213, at: "2026-10-25T09:47:03Z", actor: "admin:mara.wu", event: "circuit.manual.open", subject: "razergold", batch: null, hmacShort: null, orderNumber: null, keyVersion: "—", summary: "Manual trip after 5× 503 maintenance — traffic re-routed" },
  { id: 104_212, at: "2026-10-25T09:41:12Z", actor: "admin:j.tanaka", event: "vault.import.rollback", subject: "DD310 · SEA", batch: "B-2026-10-25B", hmacShort: "1bf9ce8a02d46b33", orderNumber: null, keyVersion: "k3", summary: "3 malformed rows rolled back, batch quarantined" },
  { id: 104_211, at: "2026-10-25T09:18:57Z", actor: "system", event: "voucher.reserved", subject: "UC120 · GLOBAL", batch: "B-2026-09-30", hmacShort: "88e2a31d7c5406fb", orderNumber: "SLX-2026-012481", keyVersion: "k3", summary: "Reservation leased 120 s (SKIP-LOCKED)" },
  { id: 104_210, at: "2026-10-25T08:52:39Z", actor: "admin:t.okonkwo", event: "quarantine.destroy", subject: "APL50 · GLOBAL", batch: "B-2026-05-22", hmacShort: "6b71f3ce0a92d485", orderNumber: null, keyVersion: "k3", summary: "Burned 2× test codes leaked into prod batch (fraud chargeback)" },
  { id: 104_209, at: "2026-10-24T23:04:15Z", actor: "system", event: "key.rotation.verified", subject: "vault", batch: null, hmacShort: null, orderNumber: null, keyVersion: "k3", summary: "Nightly blind-index spot check: 50/50 matched, constant-time" },
  { id: 104_208, at: "2026-10-24T22:40:09Z", actor: "admin:mara.wu", event: "order.refund.posted", subject: "ledger:asset:stripe ↔ revenue:gaming", batch: null, hmacShort: null, orderNumber: "SLX-2026-012338", keyVersion: "—", summary: "Full gateway refund posted, journal J-8841 balanced (D=C)" },
  { id: 104_207, at: "2026-10-24T21:12:50Z", actor: "system", event: "voucher.delivered", subject: "NITRO1M · GLOBAL", batch: "B-2026-08-08", hmacShort: "e0d4b9725f8a1c6e", orderNumber: "SLX-2026-012391", keyVersion: "k3", summary: "Delivered in 11.8 s" },
];

/* ── Quarantine bay (PAGE-105) ──────────────────────────────────────────── */

export type QuarantineReason =
  | "duplicate_serial"
  | "supplier_recall"
  | "checksum_fail"
  | "fraud_chargeback"
  | "test_code";

export interface QuarantineRow {
  id: string;
  sku: string;
  region: string;
  hmacShort: string;
  reason: QuarantineReason;
  batch: string;
  importedAt: string;
  daysToExpiry: number | null;
  ageMins: number;
  supplier: string;
  /** Vault face value when known; recall/duplicate rows may not carry it. */
  amountCents?: number;
  note?: string;
}

export const QUARANTINE_REASONS: Record<QuarantineReason, string> = {
  duplicate_serial: "Duplicate serial",
  supplier_recall: "Supplier recall",
  checksum_fail: "Checksum failure",
  fraud_chargeback: "Fraud chargeback",
  test_code: "Test code",
};

export const QUARANTINE_CODES: QuarantineRow[] = [
  { id: "VC-84921", sku: "STEAM20", region: "GLOBAL", hmacShort: "a41c7f209b83d1e6", reason: "supplier_recall", batch: "B-2026-10-03", importedAt: "2026-10-25T08:44:00Z", daysToExpiry: 121, ageMins: 104, supplier: "VaultDirect", amountCents: 2069, note: "Recall RZ-2214 — 4 of 6 in batch" },
  { id: "VC-84920", sku: "STEAM20", region: "GLOBAL", hmacShort: "08d1e5b7c2f34906", reason: "supplier_recall", batch: "B-2026-10-03", importedAt: "2026-10-25T08:44:00Z", daysToExpiry: 121, ageMins: 104, supplier: "VaultDirect" },
  { id: "VC-84917", sku: "UC325", region: "GLOBAL", hmacShort: "d520c6ab3f19e470", reason: "duplicate_serial", batch: "B-2026-10-25A", importedAt: "2026-10-25T09:52:00Z", daysToExpiry: null, ageMins: 56, supplier: "Smile.One" },
  { id: "VC-84914", sku: "GC3280", region: "GLOBAL", hmacShort: "3b8f02a6d17c4e59", reason: "checksum_fail", batch: "B-2026-09-01", importedAt: "2026-10-25T07:10:00Z", daysToExpiry: null, ageMins: 218, supplier: "RazerGold" },
  { id: "VC-84911", sku: "APL50", region: "GLOBAL", hmacShort: "6b71f3ce0a92d485", reason: "fraud_chargeback", batch: "B-2026-05-22", importedAt: "2026-10-24T20:30:00Z", daysToExpiry: 63, ageMins: 842, supplier: "VaultDirect", note: "Chargeback TXN chtb_8h21 · codes burned same day as recovery" },
  { id: "VC-84909", sku: "DD310", region: "SEA", hmacShort: "90c4ae17f3b2d86e", reason: "test_code", batch: "B-2026-10-25B", importedAt: "2026-10-25T09:47:00Z", daysToExpiry: 28, ageMins: 62, supplier: "UniPin" },
  { id: "VC-84903", sku: "STEAM50", region: "GLOBAL", hmacShort: "c93a18f7d64b02ae", reason: "duplicate_serial", batch: "B-2026-09-01", importedAt: "2026-10-24T18:05:00Z", daysToExpiry: 121, ageMins: 1644, supplier: "VaultDirect" },
];

/* ── Suppliers (PAGE-106 … 109) ─────────────────────────────────────────── */

export interface SupplierRow {
  id: SupplierId;
  name: string;
  kind: "B2B gateway" | "Direct vault";
  status: "ok" | "degraded" | "offline";
  latencyMs: number;
  successRate: number;
  lastSyncSecs: number;
  circuit: CircuitState;
  floatCents: number;
  floatCurrency: string;
  regions: string[];
  routes: number;
}

export const SUPPLIERS: SupplierRow[] = [
  { id: "smileone", name: "Smile.One", kind: "B2B gateway", status: "ok", latencyMs: 214, successRate: 99.4, lastSyncSecs: 12, circuit: "closed", floatCents: 512_000, floatCurrency: "USD", regions: ["GLOBAL", "BR", "MENA"], routes: 9 },
  { id: "unipin", name: "UniPin", kind: "B2B gateway", status: "degraded", latencyMs: 938, successRate: 96.1, lastSyncSecs: 41, circuit: "half-open", floatCents: 187_000, floatCurrency: "USD", regions: ["SEA", "ID", "PH"], routes: 7 },
  { id: "codashop", name: "Codashop", kind: "B2B gateway", status: "ok", latencyMs: 171, successRate: 99.8, lastSyncSecs: 8, circuit: "closed", floatCents: 344_000, floatCurrency: "USD", regions: ["SEA", "MY"], routes: 6 },
  { id: "razergold", name: "RazerGold", kind: "B2B gateway", status: "offline", latencyMs: 0, successRate: 61.2, lastSyncSecs: 1_140, circuit: "open", floatCents: 96_000, floatCurrency: "USD", regions: ["GLOBAL", "TW"], routes: 4 },
  { id: "vaultdirect", name: "VaultDirect", kind: "Direct vault", status: "ok", latencyMs: 22, successRate: 99.95, lastSyncSecs: 5, circuit: "closed", floatCents: 1_240_000, floatCurrency: "USD", regions: ["GLOBAL"], routes: 12 },
];

export interface SupplierBalance {
  id: SupplierId;
  currency: string;
  balanceCents: number;
  thresholdCents: number;
  autoTopUp: boolean;
  topUpTargetCents: number;
  burn30dCents: number;
  lastTopUp: { date: string; amountCents: number } | null;
  contact: string;
}

export const SUPPLIER_BALANCES: SupplierBalance[] = [
  { id: "smileone", currency: "USD", balanceCents: 512_000, thresholdCents: 300_000, autoTopUp: true, topUpTargetCents: 800_000, burn30dCents: 641_300, lastTopUp: { date: "2026-10-19", amountCents: 800_000 }, contact: "partnerships@smile.one" },
  { id: "unipin", currency: "USD", balanceCents: 187_000, thresholdCents: 250_000, autoTopUp: false, topUpTargetCents: 500_000, burn30dCents: 312_800, lastTopUp: { date: "2026-09-28", amountCents: 500_000 }, contact: "b2b@unipin.com" },
  { id: "codashop", currency: "USD", balanceCents: 344_000, thresholdCents: 200_000, autoTopUp: true, topUpTargetCents: 600_000, burn30dCents: 398_600, lastTopUp: { date: "2026-10-11", amountCents: 600_000 }, contact: "merchants@codashop.com" },
  { id: "razergold", currency: "USD", balanceCents: 96_000, thresholdCents: 150_000, autoTopUp: false, topUpTargetCents: 300_000, burn30dCents: 89_400, lastTopUp: { date: "2026-10-02", amountCents: 300_000 }, contact: "rzx-support@razer.com" },
  { id: "vaultdirect", currency: "USD", balanceCents: 1_240_000, thresholdCents: 400_000, autoTopUp: true, topUpTargetCents: 1_500_000, burn30dCents: 1_036_500, lastTopUp: { date: "2026-10-16", amountCents: 1_500_000 }, contact: "internal · virtual account 1209 4471 0082" },
];

export interface SupplierTelemetry {
  id: SupplierId;
  points: number[];
  p50: number;
  p95: number;
  p99: number;
  codes: { code: string; count: number; label: string }[];
  wall: { code: string; endpoint: string; count: number; at: string; note: string }[];
}

export const SUPPLIER_TELEMETRY: SupplierTelemetry[] = [
  { id: "smileone", points: [208, 221, 199, 214, 232, 210, 195, 204, 226, 218, 205, 199, 241, 219, 207, 212, 228, 216, 202, 219, 234, 214, 221, 214], p50: 214, p95: 268, p99: 331, codes: [{ code: "200", count: 3_412, label: "OK" }, { code: "429", count: 18, label: "Rate limited" }, { code: "503", count: 2, label: "Maintenance" }, { code: "500", count: 9, label: "Upstream error" }], wall: [{ code: "200", endpoint: "payment/smilepay.php", count: 412, at: "2026-10-25T10:28:02Z", note: "median 214 ms" }, { code: "429", endpoint: "payment/smilepay.php", count: 6, at: "2026-10-25T10:02:14Z", note: "burst RPS 5 → backoff 2 s" }, { code: "200", endpoint: "balance/check.php", count: 96, at: "2026-10-25T09:58:12Z", note: "float sync 41 s" }] },
  { id: "unipin", points: [412, 486, 533, 610, 721, 804, 938, 1102, 986, 874, 962, 905, 838, 796, 851, 902, 944, 987, 921, 876, 832, 891, 938, 938], p50: 892, p95: 1_102, p99: 1_404, codes: [{ code: "200", count: 2_866, label: "OK" }, { code: "429", count: 47, label: "Rate limited" }, { code: "503", count: 41, label: "Maintenance" }, { code: "500", count: 63, label: "Upstream error" }], wall: [{ code: "503", endpoint: "v2/prepaid/order", count: 18, at: "2026-10-25T10:12:55Z", note: "upstream maintenance window" }, { code: "500", endpoint: "v2/prepaid/order", count: 9, at: "2026-10-25T09:44:31Z", note: "breaker half-open probing" }, { code: "200", endpoint: "v2/prepaid/order", count: 74, at: "2026-10-25T10:26:41Z", note: "recovering · 938 ms" }] },
  { id: "codashop", points: [162, 175, 168, 171, 180, 169, 164, 172, 177, 173, 168, 175, 183, 171, 169, 174, 180, 176, 170, 173, 178, 172, 176, 171], p50: 171, p95: 224, p99: 289, codes: [{ code: "200", count: 5_204, label: "OK" }, { code: "429", count: 4, label: "Rate limited" }, { code: "503", count: 0, label: "Maintenance" }, { code: "500", count: 6, label: "Upstream error" }], wall: [{ code: "200", endpoint: "api/v1/order", count: 688, at: "2026-10-25T10:27:50Z", note: "fastest gateway · 171 ms" }, { code: "200", endpoint: "api/v1/catalog", count: 24, at: "2026-10-25T10:20:02Z", note: "SKU sync clean" }] },
  { id: "razergold", points: [997, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], p50: 997, p95: 997, p99: 997, codes: [{ code: "200", count: 61, label: "OK" }, { code: "429", count: 8, label: "Rate limited" }, { code: "503", count: 118, label: "Maintenance" }, { code: "500", count: 32, label: "Upstream error" }], wall: [{ code: "503", endpoint: "pgcapi/v2/topup", count: 41, at: "2026-10-25T09:47:03Z", note: "circuit OPEN — all traffic re-routed" }, { code: "503", endpoint: "pgcapi/v2/balance", count: 12, at: "2026-10-25T09:41:12Z", note: "manual trip by admin:mara.wu" }] },
  { id: "vaultdirect", points: [21, 24, 22, 23, 20, 22, 21, 25, 22, 21, 23, 22, 20, 21, 24, 22, 23, 21, 22, 20, 22, 21, 23, 22], p50: 22, p95: 48, p99: 74, codes: [{ code: "200", count: 9_881, label: "OK" }, { code: "429", count: 2, label: "Rate limited" }, { code: "503", count: 0, label: "Maintenance" }, { code: "500", count: 1, label: "Upstream error" }], wall: [{ code: "200", endpoint: "internal/fulfill/consume", count: 1_204, at: "2026-10-25T10:28:11Z", note: "in-region · 22 ms" }, { code: "200", endpoint: "internal/vault/audit-tail", count: 88, at: "2026-10-25T10:12:00Z", note: "audit chain append OK" }] },
];

export interface CircuitTrip {
  at: string;
  cause: string;
  detail: string;
  recoveredAt: string | null;
}

export const CIRCUIT_BREAKERS: Record<SupplierId, { state: CircuitState; cooldownUntil: string | null; probes: number; trips: CircuitTrip[] }> = {
  smileone: { state: "closed", cooldownUntil: null, probes: 0, trips: [{ at: "2026-10-18T14:21:00Z", cause: "auto · 5 consecutive timeouts", detail: "Edge route flapped on 500s; opened 30 s, half-open probe recovered", recoveredAt: "2026-10-18T14:22:41Z" }] },
  unipin: { state: "half-open", cooldownUntil: "2026-10-25T10:40:00Z", probes: 3, trips: [{ at: "2026-10-25T09:44:31Z", cause: "auto · error-rate 12% > 5% across 60 s", detail: "Upstream 503 maintenance; breaker opened, 60 s cooldown, now probing", recoveredAt: null }, { at: "2026-10-11T02:19:00Z", cause: "auto · 429 burst", detail: "Rate-limit burst during mega-sale; opened 45 s", recoveredAt: "2026-10-11T02:20:12Z" }] },
  codashop: { state: "closed", cooldownUntil: null, probes: 0, trips: [{ at: "2026-09-30T07:03:00Z", cause: "auto · TLS handshake fail", detail: "Cert rotation window; opened 20 s, recovered first probe", recoveredAt: "2026-09-30T07:04:02Z" }] },
  razergold: { state: "open", cooldownUntil: "2026-10-25T11:47:03Z", probes: 0, trips: [{ at: "2026-10-25T09:47:03Z", cause: "manual trip · admin:mara.wu", detail: "5× 503 maintenance; 5% error rate sustained 8 min. Traffic moved to UniPin/VaultDirect", recoveredAt: null }] },
  vaultdirect: { state: "closed", cooldownUntil: null, probes: 0, trips: [] },
};

/* ── Alerts (PAGE-110) ─────────────────────────────────────────────────── */

export interface AlertRule {
  id: string;
  sku: string;
  label: string;
  minAvailable: number;
  current: number;
  severity: "info" | "warn" | "danger";
  channel: string;
  lastTriggered: string | null;
  touches24h: number;
  enabled: boolean;
}

export const ALERT_RULES: AlertRule[] = [
  { id: "AR-31", sku: "UC1800", label: "UC 1800 · SmileOne", minAvailable: 800, current: 640, severity: "warn", channel: "Discord #slix-ops", lastTriggered: "2026-10-25T04:02:00Z", touches24h: 4, enabled: true },
  { id: "AR-29", sku: "UC325", label: "UC 325 · SmileOne", minAvailable: 3_000, current: 4_120, severity: "info", channel: "Slack ops-vault", lastTriggered: "2026-10-22T19:12:00Z", touches24h: 0, enabled: true },
  { id: "AR-27", sku: "DD5600", label: "DD 5600 · UniPin", minAvailable: 400, current: 220, severity: "danger", channel: "Discord #slix-ops", lastTriggered: "2026-10-24T21:40:00Z", touches24h: 9, enabled: true },
  { id: "AR-24", sku: "STEAM20", label: "Steam $20 · VaultDirect", minAvailable: 400, current: 560, severity: "info", channel: "Email purchasing@slix.gg", lastTriggered: "2026-10-23T11:05:00Z", touches24h: 2, enabled: true },
  { id: "AR-21", sku: "NFLX50", label: "Netflix $50 · VaultDirect", minAvailable: 200, current: 128, severity: "danger", channel: "Discord #slix-ops", lastTriggered: "2026-10-24T14:33:00Z", touches24h: 6, enabled: true },
  { id: "AR-18", sku: "DD310", label: "DD 310 · UniPin", minAvailable: 1_500, current: 3_050, severity: "info", channel: "Email purchasing@slix.gg", lastTriggered: null, touches24h: 0, enabled: false },
  { id: "AR-14", sku: "GC3280", label: "Genshin 3280 · RazerGold", minAvailable: 500, current: 860, severity: "warn", channel: "Slack ops-vault", lastTriggered: "2026-10-25T09:47:00Z", touches24h: 3, enabled: false },
  { id: "AR-11", sku: "RBX1700", label: "Roblox 1700 · VaultDirect", minAvailable: 600, current: 2_010, severity: "info", channel: "Discord #slix-ops", lastTriggered: null, touches24h: 0, enabled: true },
];

/* ── Expirations (PAGE-111) ────────────────────────────────────────────── */

export interface ExpiryBatch {
  id: string;
  sku: string;
  product: string;
  count: number;
  region: string;
  expiresAt: string;
  bucketDays: 7 | 30 | 90;
  valueCents: number;
  supplier: string;
  disposition: "maturing" | "clearance-live" | "catch" | "burn-scheduled";
}

export const EXPIRY_BATCHES: ExpiryBatch[] = [
  { id: "B-2026-10-03", sku: "NFLX50", product: "Netflix", count: 128, region: "GLOBAL", expiresAt: "2026-11-01T23:59:00Z", bucketDays: 7, valueCents: 650_112, supplier: "VaultDirect", disposition: "clearance-live" },
  { id: "B-2026-10-03", sku: "DD5600", product: "Free Fire", count: 220, region: "SEA", expiresAt: "2026-11-01T14:00:00Z", bucketDays: 7, valueCents: 945_780, supplier: "UniPin", disposition: "catch" },
  { id: "B-2026-09-17", sku: "VP2050", product: "Valorant", count: 310, region: "GLOBAL", expiresAt: "2026-11-09T00:00:00Z", bucketDays: 30, valueCents: 619_690, supplier: "RazerGold", disposition: "maturing" },
  { id: "B-2026-09-30", sku: "DD310", product: "Free Fire", count: 3_050, region: "SEA", expiresAt: "2026-11-14T10:00:00Z", bucketDays: 30, valueCents: 881_450, supplier: "UniPin", disposition: "maturing" },
  { id: "B-2026-10-03", sku: "STEAM20", product: "Steam Wallet", count: 560, region: "GLOBAL", expiresAt: "2026-11-18T23:59:00Z", bucketDays: 30, valueCents: 1_158_640, supplier: "VaultDirect", disposition: "maturing" },
  { id: "B-2026-10-03", sku: "APL50", product: "Apple / iTunes", count: 460, region: "GLOBAL", expiresAt: "2026-11-18T23:59:00Z", bucketDays: 30, valueCents: 2_308_740, supplier: "VaultDirect", disposition: "maturing" },
  { id: "B-2026-08-20", sku: "GP25", product: "Google Play", count: 742, region: "GLOBAL", expiresAt: "2026-12-27T00:00:00Z", bucketDays: 90, valueCents: 1_906_198, supplier: "VaultDirect", disposition: "maturing" },
  { id: "B-2026-05-22", sku: "APL50", product: "Apple / iTunes", count: 47, region: "GLOBAL", expiresAt: "2026-10-27T00:00:00Z", bucketDays: 7, valueCents: 235_893, supplier: "VaultDirect", disposition: "burn-scheduled" },
];

/* ── Orders (PAGE-112, 113, 116, 118, 119) ─────────────────────────────── */

export type OrderStatus =
  | "pending" | "awaiting_payment" | "paid" | "processing" | "delivering"
  | "delivered" | "failed" | "refunded" | "under_review" | "flagged";

export interface OrderTimelineStep {
  at: string;
  label: string;
  detail: string;
  state: "ok" | "warn" | "danger" | "note";
}

export interface OrderItemDetail {
  itemNumber: string;
  denomination: string;
  qty: number;
  unitPriceCents: number;
  deliveryKind: "direct_topup" | "code_voucher" | "link_claim";
  playerRef: { playerId: string; zoneId?: string; serverRegion?: string };
  state: string;
}

export interface OrderRow {
  id: string;
  status: OrderStatus;
  email: string;
  itemLabel: string;
  sku: string;
  qty: number;
  region: string;
  channel: "web" | "app" | "api";
  amountCents: number;
  feeCents: number;
  taxCents: number;
  gateway: "stripe" | "xendit" | "midtrans" | "ideal";
  gatewayTxn: string;
  createdAt: string;
  age: string;
  risk: number;
  flags: string[];
  supplier: SupplierId;
  playerId: string;
  nickname: string;
  device: { ip: string; geo: string; fingerprint: string; signals: string[] };
  items: OrderItemDetail[];
  timeline: OrderTimelineStep[];
  refund: { gatewayCapturedCents: number; walletCreditedCents: number; gatewayFee: number; alreadyRefundedCents: number; note?: string };
}

export const ORDERS: OrderRow[] = [
  {
    id: "SLX-2026-012489", status: "delivering", email: "r.almeida@proton.me", itemLabel: "PUBG Mobile · 325 UC ×2", sku: "UC325", qty: 2, region: "BR", channel: "app",
    amountCents: 998, feeCents: 29, taxCents: 0, gateway: "stripe", gatewayTxn: "pi_3QkLm2BzX9", createdAt: "2026-10-25T10:27:52Z", age: "2m ago", risk: 4, flags: [],
    supplier: "smileone", playerId: "982194", nickname: "RafaMataBR",
    device: { ip: "186.204.95.11", geo: "São Paulo, BR", fingerprint: "fp_a9c41e", signals: ["Returning customer (12 orders)", "Trusted device (34 d)"] },
    items: [
      { itemNumber: "SLX-2026-012489-01", denomination: "UC325", qty: 1, unitPriceCents: 499, deliveryKind: "direct_topup", playerRef: { playerId: "982194" }, state: "running" },
      { itemNumber: "SLX-2026-012489-02", denomination: "UC325", qty: 1, unitPriceCents: 499, deliveryKind: "direct_topup", playerRef: { playerId: "982194" }, state: "queued" },
    ],
    timeline: [
      { at: "2026-10-25T10:27:54Z", label: "Payment captured", detail: "Stripe pi_3QkLm2BzX9 · 3DS challenge passed · 12.7 s round trip", state: "ok" },
      { at: "2026-10-25T10:28:01Z", label: "Player ID re-verified", detail: "Nickname RafaMataBR matched (cache TTL 300 s) — Smile.One 214 ms", state: "ok" },
      { at: "2026-10-25T10:28:06Z", label: "Item 01 in flight", detail: "Smile.One order 88422114 leased by worker w-03 (lease 120 s)", state: "ok" },
    ],
    refund: { gatewayCapturedCents: 998, walletCreditedCents: 0, gatewayFee: 29, alreadyRefundedCents: 0 },
  },
  {
    id: "SLX-2026-012486", status: "delivered", email: "diyah•dot•99@gmail.com", itemLabel: "Google Play · $25 card", sku: "GP25", qty: 1, region: "GLOBAL", channel: "web",
    amountCents: 2569, feeCents: 74, taxCents: 0, gateway: "xendit", gatewayTxn: "xt_8842ffee1", createdAt: "2026-10-25T10:12:07Z", age: "18m ago", risk: 2, flags: [],
    supplier: "vaultdirect", playerId: "—", nickname: "—",
    device: { ip: "103.47.132.7", geo: "Jakarta, ID", fingerprint: "fp_77f0b2", signals: ["Successful 4 prior orders", "No anomalies"] },
    items: [{ itemNumber: "SLX-2026-012486-01", denomination: "GP25", qty: 1, unitPriceCents: 2569, deliveryKind: "code_voucher", playerRef: { playerId: "—" }, state: "delivered" }],
    timeline: [
      { at: "2026-10-25T10:12:09Z", label: "Payment captured", detail: "Xendit xt_8842ffee1 · 1-click wallet · 4.1 s", state: "ok" },
      { at: "2026-10-25T10:12:12Z", label: "Voucher reserved", detail: "GP25 blind index locked (HMAC dedupe: no prior consume)", state: "note" },
      { at: "2026-10-25T10:12:18Z", label: "Code delivered", detail: "AES-256-GCM envelope unsealed at point of sale · 11.4 s e2e", state: "ok" },
    ],
    refund: { gatewayCapturedCents: 2569, walletCreditedCents: 0, gatewayFee: 74, alreadyRefundedCents: 0 },
  },
  {
    id: "SLX-2026-012481", status: "processing", email: "kev.leong@icloud.com", itemLabel: "Roblox · 1,700 Robux", sku: "RBX1700", qty: 1, region: "GLOBAL", channel: "web",
    amountCents: 1999, feeCents: 58, taxCents: 0, gateway: "stripe", gatewayTxn: "pi_3QkKp8Cz1Q", createdAt: "2026-10-25T09:18:57Z", age: "1h 11m ago", risk: 9, flags: ["API-only resend"],
    supplier: "vaultdirect", playerId: "kevtoon", nickname: "kevtoon",
    device: { ip: "175.140.98.221", geo: "Kuala Lumpur, MY", fingerprint: "fp_b2041c", signals: ["New player ID (3 d)", "Email: +2 other accounts"] },
    items: [{ itemNumber: "SLX-2026-012481-01", denomination: "RBX1700", qty: 1, unitPriceCents: 1999, deliveryKind: "direct_topup", playerRef: { playerId: "kevtoon" }, state: "reserved" }],
    timeline: [
      { at: "2026-10-25T09:19:02Z", label: "Payment captured", detail: "Stripe pi_3QkKp8Cz1Q · 3DS frictionless", state: "ok" },
      { at: "2026-10-25T09:18:57Z", label: "Reservation leased", detail: "VaultDirect SKIP-LOCKED lease 120 s · attempt 1", state: "note" },
      { at: "2026-10-25T09:19:14Z", label: "Worker retry scheduled", detail: "Upstream queue saturated — after-cooldown backoff 30 s", state: "warn" },
    ],
    refund: { gatewayCapturedCents: 1999, walletCreditedCents: 0, gatewayFee: 58, alreadyRefundedCents: 0 },
  },
  {
    id: "SLX-2026-012477", status: "failed", email: "m.oksana@yandex.ru", itemLabel: "Genshin Impact · 3,280 Crystals", sku: "GC3280", qty: 1, region: "GLOBAL", channel: "api", amountCents: 4999, feeCents: 145, taxCents: 0, gateway: "stripe", gatewayTxn: "ch_3QkHo9Fz5K", createdAt: "2026-10-25T09:02:11Z", age: "1h 28m ago", risk: 71, flags: ["Retry exhausted", "Circuit OPEN"],
    supplier: "razergold", playerId: "150 922 331", nickname: "XenaVoid",
    device: { ip: "45.133.1.98", geo: "Rostov, RU · VPN proxy", fingerprint: "fp_00d19a", signals: ["Proxy/VPN detected", "Card BIN mismatch", "3 orders in 10 min"] },
    items: [{ itemNumber: "SLX-2026-012477-01", denomination: "GC3280", qty: 1, unitPriceCents: 4999, deliveryKind: "direct_topup", playerRef: { playerId: "150 922 331", serverRegion: "EU (Luxembourg)" }, state: "needs_manual" }],
    timeline: [
      { at: "2026-10-25T09:02:14Z", label: "Payment captured", detail: "Stripe ch_3QkHo9Fz5K · risk 71 at payment time", state: "ok" },
      { at: "2026-10-25T09:02:19Z", label: "Upstream 503", detail: "RazerGold pgcapi/v2/topup — maintenance; attempt 1 failed", state: "danger" },
      { at: "2026-10-25T09:03:02Z", label: "Retry 2 — 503 again", detail: "Backoff 30 s → 429 rate limited", state: "danger" },
      { at: "2026-10-25T09:04:41Z", label: "Route re-dispatch", detail: "Tier: RazerGold → UniPin (half-open) — no capacity", state: "warn" },
      { at: "2026-10-25T09:05:12Z", label: "Attempt 5 — dead", detail: "All 5 attempts failed → needs_manual. Waiting staff action", state: "danger" },
    ],
    refund: { gatewayCapturedCents: 4999, walletCreditedCents: 0, gatewayFee: 145, alreadyRefundedCents: 0, note: "Vault codes never burned — no fulfillment cost." },
  },
  {
    id: "SLX-2026-012471", status: "under_review", email: "z.higgins+2@gmail.com", itemLabel: "Valorant · 2,050 VP ×3", sku: "VP2050", qty: 3, region: "GLOBAL", channel: "api", amountCents: 5_997, feeCents: 178, taxCents: 0, gateway: "stripe", gatewayTxn: "ch_3Qk9f1Lm22", createdAt: "2026-10-25T08:44:02Z", age: "1h 46m ago", risk: 88, flags: ["Velocity breach", "High-value"],
    supplier: "razergold", playerId: "3001#KR", nickname: "NightOwl#3001",
    device: { ip: "102.89.34.77", geo: "Lagos, NG", fingerprint: "fp_c8710e", signals: ["6 orders → 21 min", "Card brand rotation ×3", "Account age 2 h"] },
    items: [{ itemNumber: "SLX-2026-012471-01", denomination: "VP2050", qty: 3, unitPriceCents: 1_999, deliveryKind: "code_voucher", playerRef: { playerId: "NightOwl#3001" }, state: "reserved" }],
    timeline: [
      { at: "2026-10-25T08:44:06Z", label: "Payment captured", detail: "Stripe ch_3Qk9f1Lm22 · captured", state: "ok" },
      { at: "2026-10-25T08:44:12Z", label: "Fraud verdict: review", detail: "V01 velocity + V03 high-value → tier review. Codes reserved", state: "warn" },
    ],
    refund: { gatewayCapturedCents: 5_997, walletCreditedCents: 0, gatewayFee: 178, alreadyRefundedCents: 0 },
  },
  {
    id: "SLX-2026-012460", status: "refunded", email: "s.lindqvist@fitmail.se", itemLabel: "Mobile Legends · 2,195 Diamonds", sku: "MLBD2195", qty: 1, region: "SEA", channel: "web", amountCents: 2_999, feeCents: 88, taxCents: 0, gateway: "stripe", gatewayTxn: "pi_3QjWd4Nz88", createdAt: "2026-10-24T21:12:50Z", age: "13h ago", risk: 3, flags: ["Refunded · gateway"],
    supplier: "codashop", playerId: "—", nickname: "—",
    device: { ip: "78.72.14.9", geo: "Gothenburg, SE", fingerprint: "fp_1e77aa", signals: ["Standing customer (38 orders)"] },
    items: [{ itemNumber: "SLX-2026-012460-01", denomination: "MLBD2195", qty: 1, unitPriceCents: 2_999, deliveryKind: "direct_topup", playerRef: { playerId: "—" }, state: "refunded" }],
    timeline: [
      { at: "2026-10-24T21:13:04Z", label: "Payment captured", detail: "Stripe pi_3QjWd4Nz88", state: "ok" },
      { at: "2026-10-24T21:13:31Z", label: "Fulfillment failed", detail: "Codashop 500 · route tier chain exhausted", state: "danger" },
      { at: "2026-10-24T22:40:09Z", label: "Full refund posted", detail: "Journal J-8841 · D=C · gateway void 31 s", state: "note" },
    ],
    refund: { gatewayCapturedCents: 2_999, walletCreditedCents: 0, gatewayFee: 88, alreadyRefundedCents: 2_999, note: "Code never released; gateway fee recovered from supplier settlement." },
  },
  {
    id: "SLX-2026-012447", status: "flagged", email: "a.castillo@ymail.com", itemLabel: "TikTok · 700 Coins", sku: "TTK700", qty: 5, region: "BR", channel: "app", amountCents: 4_245, feeCents: 123, taxCents: 0, gateway: "stripe", gatewayTxn: "pi_3QjV8zQx1R", createdAt: "2026-10-24T19:02:44Z", age: "15h ago", risk: 94, flags: ["Blocklist hit", "Device farm"],
    supplier: "codashop", playerId: "—", nickname: "—",
    device: { ip: "191.32.44.190", geo: "Recife, BR", fingerprint: "fp_f31c04", signals: ["Card shared across 8 accounts", "Emulator cluster IP/24", "Player ID collided with blacklisted order"] },
    items: [{ itemNumber: "SLX-2026-012447-01", denomination: "TTK700", qty: 5, unitPriceCents: 849, deliveryKind: "code_voucher", playerRef: { playerId: "—" }, state: "quarantined" }],
    timeline: [
      { at: "2026-10-24T19:02:48Z", label: "Payment captured", detail: "Stripe pi_3QjV8zQx1R", state: "ok" },
      { at: "2026-10-24T19:02:52Z", label: "Fraud verdict: block", detail: "V04 blocklist (fingerprint fp_f31c04) → codes frozen", state: "danger" },
    ],
    refund: { gatewayCapturedCents: 4_245, walletCreditedCents: 0, gatewayFee: 123, alreadyRefundedCents: 0, note: "Codes quarantined on delivery hold. Force-block pending compliance." },
  },
  {
    id: "SLX-2026-012441", status: "delivered", email: "yuki•dot•777@gmail.com", itemLabel: "Free Fire · 310 Diamonds", sku: "DD310", qty: 1, region: "SEA", channel: "app", amountCents: 289, feeCents: 8, taxCents: 0, gateway: "midtrans", gatewayTxn: "md_2b91cef4", createdAt: "2026-10-24T18:44:19Z", age: "16h ago", risk: 1, flags: [],
    supplier: "unipin", playerId: "1028394741", nickname: "YukiAmmar",
    device: { ip: "36.66.12.201", geo: "Bandung, ID", fingerprint: "fp_5ac92e", signals: ["Verified player-book entry"] },
    items: [{ itemNumber: "SLX-2026-012441-01", denomination: "DD310", qty: 1, unitPriceCents: 289, deliveryKind: "direct_topup", playerRef: { playerId: "1028394741" }, state: "delivered" }],
    timeline: [
      { at: "2026-10-24T18:44:23Z", label: "Payment captured", detail: "Midtrans md_2b91cef4 · QRIS", state: "ok" },
      { at: "2026-10-24T18:44:29Z", label: "Delivered", detail: "UniPin direct inject · 19.8 s e2e", state: "ok" },
    ],
    refund: { gatewayCapturedCents: 289, walletCreditedCents: 0, gatewayFee: 8, alreadyRefundedCents: 0 },
  },
  {
    id: "SLX-2026-012432", status: "refunded", email: "d.oseghalo@outlook.com", itemLabel: "Netflix · $50 card", sku: "NFLX50", qty: 2, region: "GLOBAL", channel: "web", amountCents: 10_158, feeCents: 297, taxCents: 0, gateway: "stripe", gatewayTxn: "pi_3QjQm2Cz47", createdAt: "2026-10-24T15:41:02Z", age: "19h ago", risk: 31, flags: ["Partial refund · wallet"],
    supplier: "vaultdirect", playerId: "—", nickname: "—",
    device: { ip: "197.210.84.18", geo: "Abuja, NG", fingerprint: "fp_9b3517", signals: ["2 gift orders same day"] },
    items: [{ itemNumber: "SLX-2026-012432-01", denomination: "NFLX50", qty: 1, unitPriceCents: 5_079, deliveryKind: "code_voucher", playerRef: { playerId: "—" }, state: "delivered" }, { itemNumber: "SLX-2026-012432-02", denomination: "NFLX50", qty: 1, unitPriceCents: 5_079, deliveryKind: "code_voucher", playerRef: { playerId: "—" }, state: "refunded" }],
    timeline: [
      { at: "2026-10-24T15:41:08Z", label: "Payment captured", detail: "Stripe pi_3QjQm2Cz47", state: "ok" },
      { at: "2026-10-24T15:41:42Z", label: "Item 01 delivered", detail: "NFLX50 envelope re-sealed to customer history", state: "ok" },
      { at: "2026-10-24T18:02:11Z", label: "Item 02 refunded (wallet)", detail: "Customer support ticket SP-884201 — $50.79 zero-gateway-loss", state: "note" },
    ],
    refund: { gatewayCapturedCents: 10_158, walletCreditedCents: 5_079, gatewayFee: 297, alreadyRefundedCents: 5_079, note: "Item 01 non-refundable — voucher was consumed at reveal." },
  },
  {
    id: "SLX-2026-012418", status: "awaiting_payment", email: "guest+7d41e2@slix.gg", itemLabel: "Steam Wallet · $20 card", sku: "STEAM20", qty: 1, region: "GLOBAL", channel: "web", amountCents: 2_069, feeCents: 0, taxCents: 0, gateway: "ideal", gatewayTxn: "—", createdAt: "2026-10-25T09:41:02Z", age: "49m ago", risk: 0, flags: [],
    supplier: "vaultdirect", playerId: "—", nickname: "—",
    device: { ip: "84.192.44.19", geo: "Antwerp, BE", fingerprint: "fp_2f0784", signals: ["Guest checkout · iDEAL intent"] },
    items: [{ itemNumber: "SLX-2026-012418-01", denomination: "STEAM20", qty: 1, unitPriceCents: 2_069, deliveryKind: "code_voucher", playerRef: { playerId: "—" }, state: "pending" }],
    timeline: [{ at: "2026-10-25T09:41:02Z", label: "Cart created", detail: "iDEAL pending — SSP redirect never landed (abandoned?)", state: "note" }],
    refund: { gatewayCapturedCents: 0, walletCreditedCents: 0, gatewayFee: 0, alreadyRefundedCents: 0, note: "No captured charge — refund not applicable yet." },
  },
  {
    id: "SLX-2026-012402", status: "pending", email: "h.dalgaard@dmail.dk", itemLabel: "Discord Nitro · 1 month", sku: "NITRO1M", qty: 1, region: "GLOBAL", channel: "web", amountCents: 999, feeCents: 0, taxCents: 0, gateway: "stripe", gatewayTxn: "—", createdAt: "2026-10-25T09:12:00Z", age: "1h 18m ago", risk: 0, flags: [],
    supplier: "vaultdirect", playerId: "—", nickname: "—",
    device: { ip: "90.56.19.2", geo: "Aarhus, DK", fingerprint: "fp_4410b9", signals: ["First-time visitor"] },
    items: [{ itemNumber: "SLX-2026-012402-01", denomination: "NITRO1M", qty: 1, unitPriceCents: 999, deliveryKind: "code_voucher", playerRef: { playerId: "—" }, state: "pending" }],
    timeline: [{ at: "2026-10-25T09:12:00Z", label: "Cart created", detail: "Checkout intent · card form not completed", state: "note" }],
    refund: { gatewayCapturedCents: 0, walletCreditedCents: 0, gatewayFee: 0, alreadyRefundedCents: 0, note: "Nothing to refund yet — awaiting payment." },
  },
  {
    id: "SLX-2026-012391", status: "delivered", email: "f.beaulieu@apinc.fr", itemLabel: "Discord Nitro · 12 months", sku: "NITRO1Y", qty: 1, region: "GLOBAL", channel: "app", amountCents: 9_999, feeCents: 290, taxCents: 0, gateway: "stripe", gatewayTxn: "pi_3QjMz9Hz31", createdAt: "2026-10-24T14:02:33Z", age: "20h ago", risk: 5, flags: [],
    supplier: "vaultdirect", playerId: "—", nickname: "—",
    device: { ip: "176.167.2.31", geo: "Lyon, FR", fingerprint: "fp_6c02d7", signals: ["Standing customer (52 orders)"] },
    items: [{ itemNumber: "SLX-2026-012391-01", denomination: "NITRO1Y", qty: 1, unitPriceCents: 9_999, deliveryKind: "link_claim", playerRef: { playerId: "—" }, state: "delivered" }],
    timeline: [{ at: "2026-10-24T21:12:50Z", label: "Delivered", detail: "Wrapped in gift claim link · Nitro 12 mo", state: "ok" }],
    refund: { gatewayCapturedCents: 9_999, walletCreditedCents: 0, gatewayFee: 290, alreadyRefundedCents: 0 },
  },
  {
    id: "SLX-2026-012372", status: "failed", email: "w.nkosi@zmail.co.za", itemLabel: "Call of Duty: Mobile · 880 CP", sku: "CP880", qty: 1, region: "SEA", channel: "api", amountCents: 999, feeCents: 29, taxCents: 0, gateway: "stripe", gatewayTxn: "pi_3QjK04Mz5L", createdAt: "2026-10-24T11:19:40Z", age: "23h ago", risk: 44, flags: ["Supplier timeout"],
    supplier: "codashop", playerId: "44922730", nickname: "WrenkN",
    device: { ip: "105.186.22.4", geo: "Johannesburg, ZA", fingerprint: "fp_70de31", signals: ["High latency market"] },
    items: [{ itemNumber: "SLX-2026-012372-01", denomination: "CP880", qty: 1, unitPriceCents: 999, deliveryKind: "direct_topup", playerRef: { playerId: "44922730" }, state: "needs_manual" }],
    timeline: [
      { at: "2026-10-24T11:19:44Z", label: "Payment captured", detail: "Stripe pi_3QjK04Mz5L", state: "ok" },
      { at: "2026-10-24T11:20:02Z", label: "Gateway timeout", detail: "Codashop socket 2,400 ms read deadline ×4 → dead-letter", state: "danger" },
      { at: "2026-10-24T14:02:33Z", label: "Needs manual", detail: "Batch mass retry pending via bulk tool (PAGE-116)", state: "warn" },
    ],
    refund: { gatewayCapturedCents: 999, walletCreditedCents: 0, gatewayFee: 29, alreadyRefundedCents: 0 },
  },
  {
    id: "SLX-2026-012365", status: "failed", email: "i.braga@zim.com.br", itemLabel: "PUBG Mobile · 60 UC", sku: "UC060", qty: 1, region: "BR", channel: "app", amountCents: 99, feeCents: 3, taxCents: 0, gateway: "stripe", gatewayTxn: "pi_3QJFd39Hz1", createdAt: "2026-10-24T07:41:09Z", age: "1d 3h ago", risk: 67, flags: ["Retry exhausted", "player_id invalid"],
    supplier: "smileone", playerId: "2800", nickname: "—",
    device: { ip: "177.44.18.90", geo: "Belém, BR", fingerprint: "fp_03b1ae", signals: ["Player ID validated 0 digits", "Account under 1 h"] },
    items: [{ itemNumber: "SLX-2026-012365-01", denomination: "UC060", qty: 1, unitPriceCents: 99, deliveryKind: "direct_topup", playerRef: { playerId: "2800" }, state: "needs_manual" }],
    timeline: [
      { at: "2026-10-24T07:41:14Z", label: "Payment captured", detail: "Stripe pi_3QJFd39Hz1", state: "ok" },
      { at: "2026-10-24T07:41:21Z", label: "Upstream 400", detail: "Smile.One player_id validation failed (player \"2800\" is 4 digits)", state: "danger" },
      { at: "2026-10-24T07:43:49Z", label: "Dead-letter", detail: "attempts exhausted (5/5) → manual override or refund", state: "danger" },
    ],
    refund: { gatewayCapturedCents: 99, walletCreditedCents: 0, gatewayFee: 3, alreadyRefundedCents: 0, note: "Cancelled upstream, non-recoverable." },
  },
  {
    id: "SLX-2026-012355", status: "delivered", email: "l.martins@mailbox.pt", itemLabel: "Apple / iTunes · $50 card", sku: "APL50", qty: 1, region: "GLOBAL", channel: "web", amountCents: 5_019, feeCents: 146, taxCents: 0, gateway: "stripe", gatewayTxn: "pi_3QJDn1Hz02", createdAt: "2026-10-24T03:22:44Z", age: "1d 7h ago", risk: 8, flags: [],
    supplier: "vaultdirect", playerId: "—", nickname: "—",
    device: { ip: "87.102.44.20", geo: "Lisbon, PT", fingerprint: "fp_3ab901", signals: ["12th APL50 this quarter"] },
    items: [{ itemNumber: "SLX-2026-012355-01", denomination: "APL50", qty: 1, unitPriceCents: 5_019, deliveryKind: "code_voucher", playerRef: { playerId: "—" }, state: "delivered" }],
    timeline: [{ at: "2026-10-24T03:22:52Z", label: "Delivered", detail: "VaultDirect envelope re-sealed · 9.9 s e2e", state: "ok" }],
    refund: { gatewayCapturedCents: 5_019, walletCreditedCents: 0, gatewayFee: 146, alreadyRefundedCents: 0 },
  },
  {
    id: "SLX-2026-012338", status: "refunded", email: "g.mbeki@gmx.net", itemLabel: "Spotify · $10 eGift", sku: "SPOT10", qty: 2, region: "GLOBAL", channel: "api", amountCents: 2_098, feeCents: 61, taxCents: 0, gateway: "xendit", gatewayTxn: "xt_4412f00b", createdAt: "2026-10-24T22:40:09Z", age: "12h ago", risk: 12, flags: ["Refunded · gateway"],
    supplier: "vaultdirect", playerId: "—", nickname: "—",
    device: { ip: "41.203.77.19", geo: "Windhoek, NA", fingerprint: "fp_e33910", signals: ["Reseller account tier"] },
    items: [{ itemNumber: "SLX-2026-012338-01", denomination: "SPOT10", qty: 2, unitPriceCents: 1_049, deliveryKind: "code_voucher", playerRef: { playerId: "—" }, state: "refunded" }],
    timeline: [
      { at: "2026-10-24T22:40:15Z", label: "Payment captured", detail: "Xendit xt_4412f00b", state: "ok" },
      { at: "2026-10-25T08:52:39Z", label: "Refund posted", detail: "Full gateway refund · duplicate purchase auto-detect", state: "note" },
    ],
    refund: { gatewayCapturedCents: 2_098, walletCreditedCents: 0, gatewayFee: 61, alreadyRefundedCents: 2_098, note: "Codes voided before first reveal — no stock loss." },
  },
];

export function getOrder(id: string): OrderRow | undefined {
  return ORDERS.find((o) => o.id === id);
}

/* ── Fulfillment queue (PAGE-114 … 116) ────────────────────────────────── */

export interface QueueJob {
  id: string;
  orderNumber: string;
  itemNumber: string;
  sku: string;
  supplier: SupplierId;
  state: "queued" | "running" | "retrying" | "needs_manual" | "dead" | "succeeded";
  attempt: number;
  leaseSecs: number | null;
  errorClass: string | null;
  waited: string;
  updatedAt: string;
}

export const QUEUE_JOBS: QueueJob[] = [
  { id: "j-88471", orderNumber: "SLX-2026-012489", itemNumber: "SLX-2026-012489-01", sku: "UC325", supplier: "smileone", state: "running", attempt: 1, leaseSecs: 42, errorClass: null, waited: "queued 4 s", updatedAt: "2026-10-25T10:28:06Z" },
  { id: "j-88470", orderNumber: "SLX-2026-012489", itemNumber: "SLX-2026-012489-02", sku: "UC325", supplier: "smileone", state: "queued", attempt: 0, leaseSecs: null, errorClass: null, waited: "queued 2 s", updatedAt: "2026-10-25T10:28:04Z" },
  { id: "j-88469", orderNumber: "SLX-2026-012475", itemNumber: "SLX-2026-012475-01", sku: "TTK700", supplier: "codashop", state: "running", attempt: 1, leaseSecs: 88, errorClass: null, waited: "queued 6 s", updatedAt: "2026-10-25T10:27:58Z" },
  { id: "j-88466", orderNumber: "SLX-2026-012481", itemNumber: "SLX-2026-012481-01", sku: "RBX1700", supplier: "vaultdirect", state: "retrying", attempt: 2, leaseSecs: 30, errorClass: "upstream_timeout", waited: "queued 3 s", updatedAt: "2026-10-25T10:26:12Z" },
  { id: "j-88465", orderNumber: "SLX-2026-012484", itemNumber: "SLX-2026-012484-01", sku: "NFLX50", supplier: "vaultdirect", state: "queued", attempt: 0, leaseSecs: null, errorClass: null, waited: "queued 9 s", updatedAt: "2026-10-25T10:28:01Z" },
  { id: "j-88461", orderNumber: "SLX-2026-012477", itemNumber: "SLX-2026-012477-01", sku: "GC3280", supplier: "razergold", state: "needs_manual", attempt: 5, leaseSecs: null, errorClass: "upstream_maintenance", waited: "held 1 h 5 m", updatedAt: "2026-10-25T09:05:12Z" },
  { id: "j-88458", orderNumber: "SLX-2026-012471", itemNumber: "SLX-2026-012471-01", sku: "VP2050", supplier: "razergold", state: "needs_manual", attempt: 1, leaseSecs: null, errorClass: "fraud_hold", waited: "held 1 h 44 m", updatedAt: "2026-10-25T08:44:12Z" },
  { id: "j-88452", orderNumber: "SLX-2026-012460", itemNumber: "SLX-2026-012460-01", sku: "MLBD2195", supplier: "codashop", state: "dead", attempt: 5, leaseSecs: null, errorClass: "gateway_500", waited: "refunded at 22:40", updatedAt: "2026-10-24T21:13:31Z" },
  { id: "j-88449", orderNumber: "SLX-2026-012372", itemNumber: "SLX-2026-012372-01", sku: "CP880", supplier: "codashop", state: "retrying", attempt: 4, leaseSecs: 15, errorClass: "read_timeout", waited: "queued 2 m", updatedAt: "2026-10-25T10:22:47Z" },
  { id: "j-88445", orderNumber: "SLX-2026-012365", itemNumber: "SLX-2026-012365-01", sku: "UC060", supplier: "smileone", state: "dead", attempt: 5, leaseSecs: null, errorClass: "player_id_invalid", waited: "manual review 1 h", updatedAt: "2026-10-24T07:43:49Z" },
  { id: "j-88441", orderNumber: "SLX-2026-012348", itemNumber: "SLX-2026-012348-01", sku: "RBX400", supplier: "vaultdirect", state: "succeeded", attempt: 1, leaseSecs: null, errorClass: null, waited: "12 s e2e", updatedAt: "2026-10-25T09:41:44Z" },
  { id: "j-88440", orderNumber: "SLX-2026-012486", itemNumber: "SLX-2026-012486-01", sku: "GP25", supplier: "vaultdirect", state: "succeeded", attempt: 1, leaseSecs: null, errorClass: null, waited: "11 s e2e", updatedAt: "2026-10-25T10:12:18Z" },
];

export const QUEUE_WORKERS = { active: 8, idle: 2, crashed: 0, concurrency: 24, queueDepth: 5, p50LatencyMs: 412, redisMemory: "182 MB", bullVersion: "BullMQ 5.34 / Redis 7.2" };

/* ── Override (PAGE-115) ───────────────────────────────────────────────── */

export const OVERRIDE_ROUTES = [
  "smile_one (production)",
  "unipin (production)",
  "codashop (production)",
  "razergold — down currently",
  "vault_direct (direct vault)",
];

export const OVERRIDE_CANDIDATES = [
  { itemNumber: "SLX-2026-012477-01", orderNumber: "SLX-2026-012477", sku: "GC3280", supplier: "razergold", errorClass: "upstream_maintenance", attempt: 5 },
  { itemNumber: "SLX-2026-012372-01", orderNumber: "SLX-2026-012372", sku: "CP880", supplier: "codashop", errorClass: "read_timeout", attempt: 4 },
  { itemNumber: "SLX-2026-012365-01", orderNumber: "SLX-2026-012365", sku: "UC060", supplier: "smileone", errorClass: "player_id_invalid", attempt: 5 },
  { itemNumber: "SLX-2026-012471-01", orderNumber: "SLX-2026-012471", sku: "VP2050", supplier: "razergold", errorClass: "fraud_hold", attempt: 1 },
];

/* ── Batch ops (PAGE-116) ──────────────────────────────────────────────── */

export const BATCH_SCOPES = {
  failed: ORDERS.filter((o) => o.status === "failed"),
  refunded: ORDERS.filter((o) => o.status === "refunded"),
  resend: ORDERS.filter((o) => o.status === "delivered"),
  export: ORDERS,
};

/* ── Nickname lookup (PAGE-117) ────────────────────────────────────────── */

export interface NicknameHit {
  playerId: string;
  nickname: string;
  region: string;
  verifiedAt: string;
  cached: boolean;
  ttlMin: number;
  source: string;
}

export const NICKNAME_BOOK: Record<string, NicknameHit> = {
  "982194": { playerId: "982194", nickname: "RafaMataBR", region: "BR", verifiedAt: "2026-10-25T10:28:01Z", cached: true, ttlMin: 5, source: "smile_one matchPlayer" },
  "1028394741": { playerId: "1028394741", nickname: "YukiAmmar", region: "ID", verifiedAt: "2026-10-25T10:12:01Z", cached: true, ttlMin: 5, source: "unipin getNickname" },
  "982451001": { playerId: "982451001", nickname: "SovaPrimer", region: "GLOBAL", verifiedAt: "2026-10-25T09:58:52Z", cached: false, ttlMin: 0, source: "riot api (live)" },
};

export const NICKNAME_RATE = { used: 48, limit: 60, windowMin: 60, cacheHitRatio: 74 };

/* ── Fraud review (PAGE-119) ───────────────────────────────────────────── */

export interface FraudCase {
  id: string;
  orderNumber: string;
  verdict: "review" | "block";
  score: number;
  reasons: string[];
  emailMasked: string;
  amountCents: number;
  age: string;
  ruleHits: { rule: string; label: string; severity: string }[];
  deviceSummary: string;
}

export const FRAUD_QUEUE: FraudCase[] = [
  { id: "FD-2214", orderNumber: "SLX-2026-012471", verdict: "review", score: 88, reasons: ["Velocity 6×/21 min", "Card rotation ×3", "High-value ×2.1σ"], emailMasked: "z•••••ns+2@gmail.com", amountCents: 5_997, age: "1 h 46 m", ruleHits: [{ rule: "V01", label: "Hourly order count", severity: "high" }, { rule: "V03", label: "High-value transaction", severity: "medium" }], deviceSummary: "fp_c8710e · Lagos, NG · account 2 h old" },
  { id: "FD-2213", orderNumber: "SLX-2026-012447", verdict: "block", score: 94, reasons: ["Blocklist fingerprint", "Device farm /24", "Chargeback history 2"], emailMasked: "a•••••lo@ymail.com", amountCents: 4_245, age: "15 h", ruleHits: [{ rule: "V04", label: "Blocklist hit", severity: "block" }, { rule: "V02", label: "Card for multiple accounts", severity: "high" }], deviceSummary: "fp_f31c04 · emulator cluster · BR" },
  { id: "FD-2211", orderNumber: "SLX-2026-012476", verdict: "review", score: 74, reasons: ["Proxy/VPN", "Risk 74 · gift-card only"], emailMasked: "n•••••va@tutanota.com", amountCents: 1_069, age: "2 h 3 m", ruleHits: [{ rule: "V03", label: "High-value vs history", severity: "medium" }], deviceSummary: "fp_08552c · VPN endpoint DE" },
  { id: "FD-2210", orderNumber: "SLX-2026-012478", verdict: "review", score: 66, reasons: ["New account", "7 orders/5 h"], emailMasked: "k•••••an@qq.com", amountCents: 2_919, age: "3 h 12 m", ruleHits: [{ rule: "V01", label: "Hourly order count", severity: "medium" }], deviceSummary: "fp_b7720f · Shenzhen, CN" },
  { id: "FD-2208", orderNumber: "SLX-2026-012483", verdict: "block", score: 91, reasons: ["Stolen-card BIN", "3DS failed then bypassed", "Address mismatch"], emailMasked: "c•••••ra@proton.me", amountCents: 7_998, age: "40 m", ruleHits: [{ rule: "V04", label: "Blocklist BIN", severity: "block" }, { rule: "V05", label: "3DS anomaly", severity: "high" }], deviceSummary: "fp_9124ff · Tor exit relay" },
];

/* ── Notifications hub (PAGE-120) ──────────────────────────────────────── */

export type NotifChannel = "email" | "sms" | "whatsapp" | "webhook";
export type NotifStatus = "delivered" | "sent" | "failed" | "retrying";

export const NOTIF_ROWS: {
  orderNumber: string; event: "receipt" | "code_delivery" | "refund_notice" | "gift_claim";
  channel: NotifChannel; provider: string; status: NotifStatus; detail: string; at: string; nextRetry: string | null;
}[] = [
  { orderNumber: "SLX-2026-012486", event: "code_delivery", channel: "email", provider: "Postmark", status: "delivered", detail: "Bounced 0 · opened 42 s after send", at: "2026-10-25T10:12:20Z", nextRetry: null },
  { orderNumber: "SLX-2026-012489", event: "receipt", channel: "email", provider: "Postmark", status: "sent", detail: "In-stream, MT SEND queue p99 412 ms", at: "2026-10-25T10:28:04Z", nextRetry: null },
  { orderNumber: "SLX-2026-012489", event: "code_delivery", channel: "whatsapp", provider: "WhatsApp Business API", status: "delivered", detail: "Template voucher_reveal_en · read receipt 18 s", at: "2026-10-25T10:28:10Z", nextRetry: null },
  { orderNumber: "SLX-2026-012477", event: "refund_notice", channel: "sms", provider: "Twilio", status: "failed", detail: "Carrier rejected RU handset (sanctioned region)", at: "2026-10-25T09:02:33Z", nextRetry: null },
  { orderNumber: "SLX-2026-012471", event: "code_delivery", channel: "email", provider: "Postmark", status: "delivered", detail: "Queued until fraud verdict clears", at: "2026-10-25T08:44:20Z", nextRetry: null },
  { orderNumber: "SLX-2026-012460", event: "refund_notice", channel: "email", provider: "Postmark", status: "delivered", detail: "Gateway void ref pi_3QjWd4Nz88 · 31 s", at: "2026-10-24T22:40:30Z", nextRetry: null },
  { orderNumber: "SLX-2026-012447", event: "receipt", channel: "webhook", provider: "Ops → Discord #risk", status: "failed", detail: "Webhook fetch to discord.com/api/webhooks 504 (relay saturated)", at: "2026-10-24T19:03:02Z", nextRetry: "2026-10-25T23:03:00Z" },
  { orderNumber: "SLX-2026-012441", event: "code_delivery", channel: "whatsapp", provider: "WhatsApp Business API", status: "delivered", detail: "Template method dd310_en", at: "2026-10-24T18:44:31Z", nextRetry: null },
  { orderNumber: "SLX-2026-012432", event: "refund_notice", channel: "email", provider: "Postmark", status: "delivered", detail: "Wallet credit $50.79 posted · SP-884201", at: "2026-10-24T18:02:22Z", nextRetry: null },
  { orderNumber: "SLX-2026-012418", event: "receipt", channel: "email", provider: "Postmark", status: "retrying", detail: "iDEAL redirect abandoned · retry scheduled 3 h", at: "2026-10-25T10:20:00Z", nextRetry: "2026-10-25T13:41:00Z" },
  { orderNumber: "SLX-2026-012365", event: "refund_notice", channel: "email", provider: "Postmark", status: "delivered", detail: "Pending refund promise after manual override", at: "2026-10-24T07:44:00Z", nextRetry: null },
  { orderNumber: "SLX-2026-012391", event: "gift_claim", channel: "email", provider: "Postmark", status: "delivered", detail: "Gift claim link delivered + 3-reminder cadence", at: "2026-10-24T21:12:55Z", nextRetry: null },
];

/* ── RPC debugger (PAGE-121) ───────────────────────────────────────────── */

export interface RpcTemplate {
  supplier: SupplierId;
  endpoint: string;
  verb: "POST";
  method: string;
  fields: { key: string; sample: string; secret: boolean; note: string }[];
  mockResponse: string;
  note: string;
}

export const RPC_TEMPLATES: RpcTemplate[] = [
  {
    supplier: "smileone", endpoint: "https://api.smile.one/mizlichecknew/balance", verb: "POST", method: "payment/balance",
    fields: [
      { key: "userid", sample: "slix-b2b-0142", secret: false, note: "merchant id" },
      { key: "game_id", sample: "166", secret: false, note: "PUBG Mobile" },
      { key: "product_id", sample: "1242", secret: false, note: "UC 325 tier" },
      { key: "timestamp", sample: "1761389914", secret: false, note: "unix s — ±60 s window" },
      { key: "sign", sample: "9f2e9d4c1b…", secret: true, note: "MD5(email+uid+products+…+partner_key)" },
    ],
    mockResponse: '{\n  "balance": "5120.00",\n  "currency": "USD",\n  "unit": "SMILE",\n  "sign": "***verified***",\n  "ret_code": 0\n}',
    note: "Sandbox allowed. Sign is computed server-side; never logged.",
  },
  {
    supplier: "unipin", endpoint: "https://api.unipin.com/v2/prepaid/order", verb: "POST", method: "prepaid/order",
    fields: [
      { key: "merchant_id", sample: "slx_merchant_my", secret: false, note: "region-scoped" },
      { key: "order_id", sample: "SLX-2026-012486-01", secret: false, note: "idempotency key" },
      { key: "product_sku", sample: "8601QP0017", secret: false, note: "GP25" },
      { key: "token", sample: "EyJhbGciOiJSUzI…", secret: true, note: "Rotates hourly (Redis cache 55 m)" },
      { key: "signature", sample: "b71c03fe8a…", secret: true, note: "HMAC-SHA256(payload, secret)" },
    ],
    mockResponse: '{\n  "status": "SUCCESS",\n  "order_id": "SLX-2026-012486-01",\n  "sn": "UP-8842-1337",\n  "token": "***redacted***",\n  "message": "ok"\n}',
    note: "403 on staging unless allowlisted CIDR. Order ids are idempotent.",
  },
  {
    supplier: "codashop", endpoint: "https://api.codashop.com/api/v1/order", verb: "POST", method: "order.v1",
    fields: [
      { key: "merchantId", sample: "codapay_rp_118", secret: false, note: "didn't call — partner tier" },
      { key: "productId", sample: "8201", secret: false, note: "DD310" },
      { key: "gameUserId", sample: "1028394741", secret: false, note: "pass-through player id" },
      { key: "apiKey", sample: "ckp_71a4f0…", secret: true, note: "read from SLIX_SUPPLIER_KEYS" },
    ],
    mockResponse: '{\n  "errorCode": 0,\n  "orderRef": "88422114",\n  "apiKey": "***redacted***",\n  "sandboxMode": false,\n  "message": "Order queued"\n}',
    note: "idempotency via orderId + 30-min window (duplicate-safe retry).",
  },
  {
    supplier: "razergold", endpoint: "https://pgcapi.rs/rzx/v2/topup", verb: "POST", method: "topup.v2",
    fields: [
      { key: "appId", sample: "slix_ops", secret: false, note: "app identifier" },
      { key: "productCode", sample: "GC3280_EU", secret: false, note: "Genshin 3280" },
      { key: "userId", sample: "150 922 331", secret: false, note: "in-game UID" },
      { key: "secretKey", sample: "***", secret: true, note: "rotated 2026-10-25 — rotate again after incident" },
    ],
    mockResponse: '{\n  "code": 5030,\n  "msg": "Service under maintenance",\n  "secretKey": "***redacted***",\n  "retryAfter": 3600\n}',
    note: "Currently 503 — circuit OPEN. Expect code 5030 until vendor window closes.",
  },
  {
    supplier: "vaultdirect", endpoint: "http://internal/fulfill/consume", verb: "POST", method: "vault.consume",
    fields: [
      { key: "sku", sample: "STEAM20", secret: false, note: "internal SKU triple" },
      { key: "item_number", sample: "SLX-2026-012489-01", secret: false, note: "idempotency key (UNIQUE)" },
      { key: "region", sample: "GLOBAL", secret: false, note: "stock partition" },
      { key: "envelope_key", sample: "***", secret: true, note: "AES-256-GCM k3 (SLIX_VAULT_KEY)" },
    ],
    mockResponse: '{\n  "code_hmac": "7f0be19c4a2d5c88…",\n  "state": "delivered",\n  "payload_enc": "***sealed***",\n  "consumed_at": "2026-10-25T10:12:18Z"\n}',
    note: "In-region loopback only. Responses hash-masked; envelope never in logs.",
  },
];

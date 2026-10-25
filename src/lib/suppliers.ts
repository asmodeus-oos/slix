/* ── Slix supplier gateways (Phase 1) ─────────────────────────────────────────
   SupplierGatewayInterface + sandbox mocks (Smile.one, UniPin, Codashop,
   RazerGold, VaultDirect). In production each adapter wraps the real provider
   API; in sandbox everything is deterministic and offline.

   Contracts:
   • lookupPlayer  — deterministic nickname pseudo (same ID → same name)
   • submitTopup   — direct currency delivery against supplier balance
   • buyVoucher    — code purchase (vault import path stores it GCM-sealed)
   • getBalance    — finance.balance:supplier:<name> probe
   Failures are typed { class, retryable } so the fulfillment worker can decide
   between instant retry, backoff, or needs_manual. Routing walks
   catalog.supplier_routes by priority and skips open circuits.                */

import { createHash, randomBytes } from "node:crypto";

export type SupplierGatewayKind =
  | "vault_direct"
  | "smile_one"
  | "unipin"
  | "codashop"
  | "razergold";

export type SupplierResult<T> =
  | { ok: true; ref: string; data: T }
  | { ok: false; error: SupplierError };

export type SupplierError = {
  class:
    | "auth"
    | "rate_limit"
    | "insufficient_balance"
    | "product_inactive"
    | "timeout"
    | "network"
    | "upstream";
  message: string;
  retryable: boolean;
};

export function ok<T>(ref: string, data: T): SupplierResult<T> {
  return { ok: true, ref, data };
}

export function err(
  type: SupplierError["class"],
  message: string,
  retryable = false
): SupplierResult<never> {
  return { ok: false, error: { class: type, message, retryable } };
}

export interface SupplierGateway {
  readonly name: string;
  lookupPlayer(params: { gameId: string; playerId: string; region: string }): Promise<
    SupplierResult<{ nickname: string; verified: true }>
  >;
  submitTopup(params: {
    gameId: string;
    playerRef: string;
    sku: string;
  }): Promise<SupplierResult<{ status: "delivered" | "processing"; deliveredSeconds: number }>>;
  buyVoucher(params: { sku: string; ref: string }): Promise<
    SupplierResult<{ code: string; supplierRef: string }>
  >;
  getBalance(): Promise<SupplierResult<{ cents: number; currency: string }>>;
}

/** Deterministic, offline-safe request/reference marker (SBOX-…). */
function sandboxRef(prefix: string) {
  return `SBOX-${prefix}-${Date.now().toString(36)}-${randomBytes(2).toString("hex")}`;
}

/** Same playerId → same nickname. Hash-derived, nothing leaves the process. */
export function pseudoNickname(id: string): string {
  const h = createHash("sha256").update(`slix-nick:${id}`).digest();
  const seeds = ["Shadow", "Luna", "Vex", "Nova", "Kite", "Sable", "Wren", "Onyx", "Rho", "Echo"];
  const tails = ["9x", "Runner", "_001", "knight", "storm", "villa", "prime", "wave"];
  return `${seeds[h[0] % seeds.length]}${String(h[1] % 100).padStart(2, "0")}${
    tails[h[2] % tails.length]
  }`;
}

export class SandboxGateway implements SupplierGateway {
  name: string;
  /** Simulated transient-failure probability per call, for retry tests. */
  private failPct: number;

  constructor(name: string, failPct = 0) {
    this.name = name;
    this.failPct = failPct;
  }

  async lookupPlayer({
    playerId,
  }: {
    gameId: string;
    playerId: string;
    region: string;
  }): Promise<SupplierResult<{ nickname: string; verified: true }>> {
    if (!/^[A-Za-z0-9_ ()#-]{3,24}$/.test(playerId)) {
      return err("product_inactive", "Player ID does not match the game's ID pattern", false);
    }
    if (this.roll()) return err("timeout", `${this.name} read timeout`, true);
    return ok(sandboxRef("PING"), { nickname: pseudoNickname(playerId), verified: true });
  }

  async submitTopup({
    playerRef,
  }: {
    gameId: string;
    playerRef: string;
    sku: string;
  }): Promise<SupplierResult<{ status: "delivered" | "processing"; deliveredSeconds: number }>> {
    if (!playerRef) return err("upstream", "Missing delivery destination", false);
    if (this.roll()) return err("network", `${this.name} connection reset`, true);
    return ok(sandboxRef("TOPUP"), { status: "delivered", deliveredSeconds: 24 });
  }

  async buyVoucher({
    sku,
  }: {
    sku: string;
    ref: string;
  }): Promise<SupplierResult<{ code: string; supplierRef: string }>> {
    if (!sku) return err("insufficient_balance", "SKU has no stock behind it", false);
    if (this.roll()) return err("rate_limit", `${this.name} 429 spike`, true);
    const ref = sandboxRef("CODE");
    const code = `${this.name.toUpperCase().slice(0, 3)}-${randomBytes(4)
      .toString("hex")
      .toUpperCase()}-${randomBytes(4).toString("hex").toUpperCase()}`;
    return ok(ref, { code, supplierRef: ref });
  }

  async getBalance(): Promise<SupplierResult<{ cents: number; currency: string }>> {
    if (this.roll()) return err("timeout", `${this.name} balance probe timeout`, true);
    return ok(sandboxRef("BAL"), { cents: 250_000, currency: "USD" });
  }

  private roll(): boolean {
    return this.failPct > 0 && Math.random() * 100 < this.failPct;
  }
}

export const suppliers: Record<SupplierGatewayKind, SupplierGateway> = {
  vault_direct: new SandboxGateway("Vault Direct"),
  smile_one: new SandboxGateway("Smile.one", 2),
  unipin: new SandboxGateway("UniPin", 2),
  codashop: new SandboxGateway("Codashop", 2),
  razergold: new SandboxGateway("RazerGold", 2),
};

export interface RouteAttempt {
  gateway: SupplierGatewayKind;
  result: SupplierResult<unknown>;
}

/** Failover walk: priority order, circuit-open routes skipped once (logged as
 *  an attempt), first ok wins. If all fail the LAST error carries through and
 *  the worker classifies the job (all retryable → backoff; else needs_manual). */
export async function routeVia<T>(
  routes: { gateway: SupplierGatewayKind; priority: number }[],
  exec: (gateway: SupplierGatewayKind) => Promise<SupplierResult<T>>,
  isCircuitOpen: (gateway: SupplierGatewayKind) => boolean = () => false
): Promise<{ result: SupplierResult<T>; attempts: RouteAttempt[] }> {
  const attempts: RouteAttempt[] = [];
  const ordered = [...routes].sort((a, b) => a.priority - b.priority);

  for (const { gateway } of ordered) {
    if (isCircuitOpen(gateway)) {
      attempts.push({ gateway, result: err("upstream", "Circuit open — route skipped", true) });
      continue;
    }
    const result = await exec(gateway);
    attempts.push({ gateway, result });
    if (result.ok) return { result, attempts };
  }

  const last = attempts.findLast((a) => !a.result.ok)?.result;
  const exhausted: SupplierResult<T> = {
    ok: false,
    error:
      last?.ok === false
        ? last.error
        : { class: "upstream", message: "All supplier routes exhausted", retryable: true },
  };
  return { result: exhausted, attempts };
}

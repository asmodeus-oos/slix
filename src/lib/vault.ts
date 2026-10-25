/* ── Slix voucher vault — AES-256-GCM envelope + HMAC blind index (Phase 1) ──
   Secrets: raw codes never hit disk or logs. Two primitives:
   • seal/unseal: AES-256-GCM (12B IV, 128-bit tag), key from env SLIX_VAULT_KEY (32B hex)
   • blindIndex: HMAC-SHA256(key, normalized code) → dedupe key stored as code_hmac (64-char hex)

   Admin reveal uses envelope decryption; never expose plaintext in telemetry. */

import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const KEY_LEN = 32;
const IV_LEN = 12;

function vaultKey(): Buffer {
  const hex = process.env.SLIX_VAULT_KEY;
  if (!hex) throw new Error("SLIX_VAULT_KEY missing (32-byte hex) — refusing to run vault ops");
  const key = Buffer.from(hex, "hex");
  if (key.length !== KEY_LEN) {
    throw new Error("SLIX_VAULT_KEY must be 64 hex chars (32 bytes)");
  }
  return key;
}

export function seal(plaintext: Uint8Array, aad: string): Uint8Array {
  const iv = randomBytes(IV_LEN);
  const cipher = createCipheriv("aes-256-gcm", vaultKey(), iv);
  cipher.setAAD(Buffer.from(aad, "utf8"));
  const ct = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Uint8Array.from(Buffer.concat([iv, tag, ct]));
}

export function unseal(payload: Uint8Array, aad: string): Uint8Array {
  const iv = payload.subarray(0, IV_LEN);
  const tag = payload.subarray(IV_LEN, IV_LEN + 16);
  const ct = payload.subarray(IV_LEN + 16);
  const decipher = createDecipheriv("aes-256-gcm", vaultKey(), Buffer.from(iv));
  decipher.setAAD(Buffer.from(aad, "utf8"));
  decipher.setAuthTag(Buffer.from(tag));
  return Uint8Array.from(Buffer.concat([decipher.update(Buffer.from(ct)), decipher.final()]));
}

/** Normalize before hashing: strip spaces/dashes, uppercase (codes are canonically upper). */
export function normalizeCode(raw: string): string {
  return raw.replace(/[\s-]/g, "").toUpperCase();
}

/** O(1) lookup key — deterministic, keyed — safe to store/index (PII blind index).
 *  Normalizes raw codes (strips spaces/dashes, uppercases) before digesting. */
export function blindIndex(raw: string, domain = "voucher-code"): string {
  return createHmac("sha256", vaultKey())
    .update(`${domain}:${normalizeCode(raw)}`)
    .digest("hex");
}

/** Constant-time dedupe comparison of two blind indexes. */
export function hmacEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

/** Single canonical plaintext payload used by suppliers/vault importers. */
export interface VaultPayload {
  code: string;
  supplierRef?: string;
  region?: string;
}

export function encodePayload(p: VaultPayload, sku: string): Uint8Array {
  return seal(Uint8Array.from(Buffer.from(JSON.stringify(p), "utf8")), `voucher:${sku}`);
}

export function decodePayload(payload: Uint8Array, sku: string): VaultPayload {
  return JSON.parse(Buffer.from(unseal(payload, `voucher:${sku}`)).toString("utf8")) as VaultPayload;
}

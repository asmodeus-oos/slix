/* Checkout funnel helpers — deterministic demo derivations.
   Every value below is a pure function of the route token / order number
   so SSR and client renders and every reload agree (Cache Components safe).  */

export function tokenHash(token: string): number {
  let h = 0;
  for (const c of token.toUpperCase()) h = (h * 31 + c.charCodeAt(0)) % 1_000_003;
  return h;
}

/** Demo validation: hash remainder decides valid / expired / consumed. */
export function tokenState(token: string): "valid" | "expired" | "consumed" {
  const r = tokenHash(token) % 3;
  return r === 2 ? "valid" : r === 1 ? "expired" : "consumed";
}

export function orderStage(orderNumber: string): number {
  return tokenHash(orderNumber) % 4; // 0 pending → 1 paid → 2 delivering → 3 delivered
}

export function orderNickname(orderNumber: string): string {
  const nicks = ["Reinhart", "LoneWolf", "SLIX_PLAYER", "PikaGamer", "WinterWolf", "SkyDiverrr"];
  return nicks[tokenHash(orderNumber) % nicks.length];
}

export function orderPlayerId(orderNumber: string): string {
  return String(50_000_000 + (tokenHash(orderNumber) % 9_999_999));
}

export function orderAmountCents(orderNumber: string): number {
  const menu = [499, 999, 2_499, 2_890, 4_990, 10_690];
  return menu[tokenHash(orderNumber) % menu.length];
}

/** Deterministic demo voucher codes in `XXXX-XXXX-XXXX-XXXX` format.
    The reveal chamber masks everything except the last 4 characters.     */
export function voucherCodes(orderNumber: string, count: number): string[] {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    let h = (tokenHash(orderNumber) * 97 + (i + 1) * 1_317) % 1_000_003;
    const groups: string[] = [];
    for (let g = 0; g < 4; g++) {
      let group = "";
      for (let k = 0; k < 4; k++) {
        h = (h * 31 + 7) % 1_000_003;
        group += alphabet[h % alphabet.length];
      }
      groups.push(group);
    }
    codes.push(groups.join("-"));
  }
  return codes;
}

/** Numeric-seconds demo timeline offsets (ties into PAGE-038 telemetry). */
export const STAGE_OFFSET_SECONDS = [0, 4, 9, 14] as const;

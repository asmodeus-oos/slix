/* Test-kit bridge: supplies a fixed dev/test vault key so vault.ts ops run
   without env provisioning. NEVER import from app code — tests/sandbox only. */

process.env.SLIX_VAULT_KEY ??=
  "6602017f2b4d0914611bd83dcb29662c39ba1d5473df00920a41a3b0cb4b8701"; // deterministic 32B hex

export { seal, unseal, normalizeCode, blindIndex, hmacEqual, encodePayload, decodePayload } from "./vault.ts";

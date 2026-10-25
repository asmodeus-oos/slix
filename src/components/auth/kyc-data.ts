/* Shared demo constants for the KYC surfaces (server-friendly, no client code). */

export const KYC_COUNTRIES: { code: string; dial: string; name: string }[] = [
  { code: "DE", dial: "+49", name: "Germany" },
  { code: "AT", dial: "+43", name: "Austria" },
  { code: "CH", dial: "+41", name: "Switzerland" },
  { code: "NL", dial: "+31", name: "Netherlands" },
  { code: "PL", dial: "+48", name: "Poland" },
  { code: "CZ", dial: "+420", name: "Czechia" },
  { code: "SK", dial: "+421", name: "Slovakia" },
  { code: "UA", dial: "+380", name: "Ukraine" },
  { code: "TR", dial: "+90", name: "Türkiye" },
  { code: "GB", dial: "+44", name: "United Kingdom" },
  { code: "US", dial: "+1", name: "United States" },
  { code: "AE", dial: "+971", name: "United Arab Emirates" },
];

/**
 * Pre-baked spending presets so users don't have to invent cap numbers.
 * Each preset maps to the four form values (cap_total, per_call_cap, expiry, funding).
 * `funding === capTotal` keeps mental math simple.
 */
export type PresetId = "demo" | "daily" | "weekly" | "custom";

export interface MandatePreset {
  id: PresetId;
  label: string;
  blurb: string;
  /** USDC values as decimal strings, matching MandateForm field format. */
  capTotal: string;
  perCallCap: string;
  /** Hours until the mandate expires from now. */
  expiryHours: string;
  funding: string;
}

export const MANDATE_PRESETS: MandatePreset[] = [
  {
    id: "demo",
    label: "Demo",
    blurb: "Tiny caps. Good for showing the flow once or twice.",
    capTotal: "1.00",
    perCallCap: "0.10",
    expiryHours: "1",
    funding: "1.00",
  },
  {
    id: "daily",
    label: "Daily",
    blurb: "Modest 24h budget for an agent making small purchases.",
    capTotal: "10.00",
    perCallCap: "0.50",
    expiryHours: "24",
    funding: "10.00",
  },
  {
    id: "weekly",
    label: "Weekly",
    blurb: "Larger week-long allowance for production-style flows.",
    capTotal: "50.00",
    perCallCap: "5.00",
    expiryHours: "168",
    funding: "50.00",
  },
  {
    id: "custom",
    label: "Custom",
    blurb: "Set every cap manually.",
    capTotal: "",
    perCallCap: "",
    expiryHours: "",
    funding: "",
  },
];

export function findPreset(id: PresetId): MandatePreset {
  return MANDATE_PRESETS.find((p) => p.id === id) ?? MANDATE_PRESETS[0];
}

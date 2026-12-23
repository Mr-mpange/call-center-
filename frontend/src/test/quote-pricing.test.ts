import { describe, expect, it } from "vitest";
import { DEFAULT_QUOTE_SCOPE } from "../components/marketing/InteractivePricingContact";
import {
  formatQuotePrice,
  quoteTotals,
  unpricedQuoteOptions,
  UNPRICED_LABEL,
} from "../components/marketing/quotePricing";

describe("marketing quote prices", () => {
  it("does not invent a rate for any picker option", () => {
    expect(unpricedQuoteOptions()).toEqual([
      "seats: 1–5 operators",
      "seats: 6–20 operators",
      "seats: 21–50 operators",
      "seats: 50+ operators",
      "numbers: 1–2 business numbers",
      "numbers: 3–10 business numbers",
      "numbers: 10+ business numbers",
      "orgMode: Single organization",
      "orgMode: Multi-tenant / Group",
      "modules: Voice & IVR Routing",
      "modules: Support Workspace & Tickets",
      "modules: Reporting & Analytics",
      "modules: AI Emerging Preview (Kiswahili)",
    ]);
  });

  it("keeps monthly and yearly totals unpriced when any line has no published rate", () => {
    const totals = quoteTotals(DEFAULT_QUOTE_SCOPE);
    expect(totals.unpriced).toBe(true);
    expect(totals.monthlyTzs).toBeNull();
    expect(totals.yearlyTzs).toBeNull();
    expect(totals.discountTzs).toBeNull();
    expect(totals.lines.map((line) => line.label)).toEqual([
      "6–20 operators",
      "3–10 business numbers",
      "Single organization",
      "Voice & IVR Routing",
      "Support Workspace & Tickets",
      "Reporting & Analytics",
    ]);
    expect(formatQuotePrice(null)).toBe(UNPRICED_LABEL);
    expect(formatQuotePrice(null, "year")).toBe(UNPRICED_LABEL);
    expect(formatQuotePrice(1500)).toBe("1,500 TSh / month");
    expect(formatQuotePrice(1500, "year")).toBe("18,000 TSh / year");
  });
});

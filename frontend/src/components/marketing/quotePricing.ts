export type BillingPeriod = "month" | "year";

export type QuoteScope = {
  seats: string;
  numbers: string;
  orgMode: string;
  modules: string[];
};

/** Shown when the repo has no published rate for that choice. */
export const UNPRICED_LABEL = "Contact sales";

export type QuotePrice = {
  /** Monthly amount in TZS. Null means no published price exists in the repo. */
  monthlyTzs: number | null;
};

/**
 * Published marketing rates. Every picker option is listed so a missing
 * amount is explicit. The repository has no plan, seat, number, module,
 * billing-period, or discount prices, so each amount stays null.
 */
export const QUOTE_PRICES = {
  seats: {
    "1–5 operators": { monthlyTzs: null },
    "6–20 operators": { monthlyTzs: null },
    "21–50 operators": { monthlyTzs: null },
    "50+ operators": { monthlyTzs: null },
  },
  numbers: {
    "1–2 business numbers": { monthlyTzs: null },
    "3–10 business numbers": { monthlyTzs: null },
    "10+ business numbers": { monthlyTzs: null },
  },
  orgMode: {
    "Single organization": { monthlyTzs: null },
    "Multi-tenant / Group": { monthlyTzs: null },
  },
  modules: {
    "Voice & IVR Routing": { monthlyTzs: null },
    "Support Workspace & Tickets": { monthlyTzs: null },
    "Reporting & Analytics": { monthlyTzs: null },
    "AI Emerging Preview (Kiswahili)": { monthlyTzs: null },
  },
} as const satisfies {
  seats: Record<string, QuotePrice>;
  numbers: Record<string, QuotePrice>;
  orgMode: Record<string, QuotePrice>;
  modules: Record<string, QuotePrice>;
};

export type QuoteLine = {
  id: string;
  group: string;
  label: string;
  monthlyTzs: number | null;
};

export function formatQuotePrice(
  monthlyTzs: number | null,
  period: BillingPeriod = "month",
): string {
  if (monthlyTzs == null || !Number.isFinite(monthlyTzs)) return UNPRICED_LABEL;
  const amount = period === "year" ? monthlyTzs * 12 : monthlyTzs;
  return `${amount.toLocaleString("en-US")} TSh / ${period}`;
}

export function priceFor(group: keyof typeof QUOTE_PRICES, label: string): number | null {
  const table = QUOTE_PRICES[group] as Record<string, QuotePrice>;
  return table[label]?.monthlyTzs ?? null;
}

export function quoteLines(scope: QuoteScope): QuoteLine[] {
  return [
    {
      id: "seats",
      group: "Operator seats",
      label: scope.seats,
      monthlyTzs: priceFor("seats", scope.seats),
    },
    {
      id: "numbers",
      group: "Business phone numbers",
      label: scope.numbers,
      monthlyTzs: priceFor("numbers", scope.numbers),
    },
    {
      id: "orgMode",
      group: "Workspace structure",
      label: scope.orgMode,
      monthlyTzs: priceFor("orgMode", scope.orgMode),
    },
    ...scope.modules.map((mod) => ({
      id: `module:${mod}`,
      group: "Capability module",
      label: mod,
      monthlyTzs: priceFor("modules", mod),
    })),
  ];
}

export function quoteTotals(scope: QuoteScope): {
  lines: QuoteLine[];
  monthlyTzs: number | null;
  yearlyTzs: number | null;
  discountTzs: number | null;
  unpriced: boolean;
} {
  const lines = quoteLines(scope);
  const unpriced = lines.some((line) => line.monthlyTzs == null);
  if (unpriced) {
    return { lines, monthlyTzs: null, yearlyTzs: null, discountTzs: null, unpriced: true };
  }
  const monthlyTzs = lines.reduce((sum, line) => sum + (line.monthlyTzs ?? 0), 0);
  return {
    lines,
    monthlyTzs,
    yearlyTzs: monthlyTzs * 12,
    discountTzs: 0,
    unpriced: false,
  };
}

export function unpricedQuoteOptions(): string[] {
  const missing: string[] = [];
  for (const [group, table] of Object.entries(QUOTE_PRICES)) {
    for (const [label, price] of Object.entries(table)) {
      if (price.monthlyTzs == null) missing.push(`${group}: ${label}`);
    }
  }
  return missing;
}

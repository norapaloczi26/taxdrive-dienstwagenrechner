/**
 * Tax parameters for company cars provided to employees in Germany.
 * Kept apart from the calculation logic so they can be updated on their own.
 * Sources and open questions: docs/steuerregeln.md
 */
export type VehicleType = "combustion" | "electric" | "hybrid";

/** Period in which the car was bought and first provided to the employee. */
export type ProvisionPeriod = "2025-01" | "2025-07";

export interface TaxRules {
  /** Monthly share of the list price for private trips. */
  monthlyFlatRate: number;
  /** Monthly share of the list price per kilometre between home and work. */
  monthlyCommuteRate: number;
  /** The list price is rounded down to a multiple of this amount (EUR). */
  listPriceRoundingStep: number;
  /** Useful life of a car under the logbook method. */
  depreciationYears: number;
  electric: {
    fraction: number;
    fractionAbovePriceLimit: number;
    priceLimit: Record<ProvisionPeriod, number>;
  };
  /** Applies to plug-in hybrids that meet the emission or range condition. */
  hybridFraction: number;
}

export const TAX_RULES: TaxRules = {
  monthlyFlatRate: 0.01,
  monthlyCommuteRate: 0.0003,
  listPriceRoundingStep: 100,
  depreciationYears: 8,
  electric: {
    fraction: 0.25,
    fractionAbovePriceLimit: 0.5,
    priceLimit: { "2025-01": 70_000, "2025-07": 100_000 },
  },
  hybridFraction: 0.5,
};

/** Share of the list price and of the depreciation or leasing costs that is taken into account. */
export function assessedFraction(
  type: VehicleType,
  period: ProvisionPeriod,
  grossListPrice: number,
  rules: TaxRules,
): number {
  switch (type) {
    case "combustion":
      return 1;
    case "hybrid":
      return rules.hybridFraction;
    case "electric":
      return grossListPrice <= rules.electric.priceLimit[period]
        ? rules.electric.fraction
        : rules.electric.fractionAbovePriceLimit;
  }
}

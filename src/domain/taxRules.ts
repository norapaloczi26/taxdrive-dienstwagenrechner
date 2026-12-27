/** Tax parameters, kept apart from the calculation logic so they can be updated on their own. */
export interface TaxRules {
  /** Monthly share of the gross list price taxed under the flat-rate method. */
  monthlyFlatRate: number;
  /** The gross list price is rounded down to a multiple of this amount (EUR). */
  listPriceRoundingStep: number;
}

/** Combustion engine cars, without commuting. */
export const COMBUSTION_RULES: TaxRules = {
  monthlyFlatRate: 0.01,
  listPriceRoundingStep: 100,
};

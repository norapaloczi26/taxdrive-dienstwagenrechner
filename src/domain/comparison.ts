import type { TaxRules } from "./taxRules";

/** All amounts are in EUR per year, all shares and rates are between 0 and 1. */
export interface ComparisonInput {
  grossListPrice: number;
  totalVehicleCosts: number;
  totalKilometers: number;
  privateKilometers: number;
  marginalTaxRate: number;
  /** Additional cost of keeping a logbook compared with the flat-rate method. */
  logbookCosts: number;
}

export interface ComparisonResult {
  privateShare: number;
  flatRateBenefit: number;
  logbookBenefit: number;
  flatRateTax: number;
  logbookTax: number;
  /** Tax saved by the logbook method, before logbook costs. */
  taxSaving: number;
  /** Tax saving minus logbook costs. Positive values favour the logbook. */
  netAdvantage: number;
  breakEven: BreakEven;
}

/**
 * Private share below which the logbook method is cheaper.
 * "never" and "always" mean there is no threshold between 0 and 1.
 */
export type BreakEven = number | "never" | "always";

const MONTHS_PER_YEAR = 12;
const WEEKS_PER_YEAR = 52;
const MINUTES_PER_HOUR = 60;

/** Opportunity cost of the time spent on the logbook plus software fees, per year. */
export function annualLogbookCosts(
  minutesPerWeek: number,
  hourlyValue: number,
  softwarePerMonth: number,
): number {
  const hours = (minutesPerWeek * WEEKS_PER_YEAR) / MINUTES_PER_HOUR;
  return hours * hourlyValue + softwarePerMonth * MONTHS_PER_YEAR;
}

export function calculateBreakEven(
  flatRateTax: number,
  logbookCosts: number,
  totalVehicleCosts: number,
  marginalTaxRate: number,
): BreakEven {
  const margin = flatRateTax - logbookCosts;
  const taxAtFullPrivateUse = marginalTaxRate * totalVehicleCosts;
  if (margin <= 0) return "never";
  if (margin > taxAtFullPrivateUse) return "always";
  return margin / taxAtFullPrivateUse;
}

export function compareMethods(input: ComparisonInput, rules: TaxRules): ComparisonResult {
  validate(input);

  const step = rules.listPriceRoundingStep;
  const roundedListPrice = Math.floor(input.grossListPrice / step) * step;
  const privateShare = input.privateKilometers / input.totalKilometers;

  const flatRateBenefit = MONTHS_PER_YEAR * rules.monthlyFlatRate * roundedListPrice;
  const logbookBenefit = input.totalVehicleCosts * privateShare;
  const flatRateTax = flatRateBenefit * input.marginalTaxRate;
  const logbookTax = logbookBenefit * input.marginalTaxRate;
  const taxSaving = flatRateTax - logbookTax;

  return {
    privateShare,
    flatRateBenefit,
    logbookBenefit,
    flatRateTax,
    logbookTax,
    taxSaving,
    netAdvantage: taxSaving - input.logbookCosts,
    breakEven: calculateBreakEven(
      flatRateTax,
      input.logbookCosts,
      input.totalVehicleCosts,
      input.marginalTaxRate,
    ),
  };
}

function validate(input: ComparisonInput): void {
  for (const [name, value] of Object.entries(input)) {
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError(`${name} must be a non-negative number`);
    }
  }
  if (input.totalKilometers === 0) throw new RangeError("totalKilometers must be positive");
  if (input.privateKilometers > input.totalKilometers) {
    throw new RangeError("privateKilometers must not exceed totalKilometers");
  }
  if (input.marginalTaxRate > 1) throw new RangeError("marginalTaxRate must not exceed 1");
}

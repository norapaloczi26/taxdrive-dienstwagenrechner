import {
  assessedFraction,
  type ProvisionPeriod,
  type TaxRules,
  type VehicleType,
} from "./taxRules";

/** All amounts are in EUR per year, all shares and rates are between 0 and 1. */
export interface ComparisonInput {
  vehicleType: VehicleType;
  provisionPeriod: ProvisionPeriod;
  grossListPrice: number;
  /** Depreciation or leasing payments, before any reduction for electric cars. */
  capitalCosts: number;
  /** Fuel or electricity, insurance, vehicle tax, maintenance. */
  operatingCosts: number;
  totalKilometers: number;
  privateKilometers: number;
  /** One-way distance between home and the first place of work. */
  commuteDistance: number;
  commuteDays: number;
  marginalTaxRate: number;
  /** Additional cost of keeping a logbook compared with the flat-rate method. */
  logbookCosts: number;
}

export interface ComparisonResult {
  privateShare: number;
  commuteShare: number;
  /** Total costs as assessed under the logbook method. */
  assessedCosts: number;
  flatRateBenefit: number;
  /** True if the flat-rate benefit was limited to the assessed costs. */
  isCapped: boolean;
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
 * Private share (without commuting) below which the logbook method is cheaper.
 * "never" and "always" mean there is no threshold within the possible range.
 */
export type BreakEven = number | "never" | "always";

const MONTHS_PER_YEAR = 12;
const WEEKS_PER_YEAR = 52;
const MINUTES_PER_HOUR = 60;
const TOLERANCE = 1e-9;

/** Opportunity cost of the time spent on the logbook plus software fees, per year. */
export function annualLogbookCosts(
  minutesPerWeek: number,
  hourlyValue: number,
  softwarePerMonth: number,
): number {
  const hours = (minutesPerWeek * WEEKS_PER_YEAR) / MINUTES_PER_HOUR;
  return hours * hourlyValue + softwarePerMonth * MONTHS_PER_YEAR;
}

export function annualDepreciation(acquisitionPrice: number, rules: TaxRules): number {
  return acquisitionPrice / rules.depreciationYears;
}

export function commuteKilometers(input: ComparisonInput): number {
  return 2 * input.commuteDistance * input.commuteDays;
}

/** Flat-rate benefit before it is limited to the actual costs. */
export function uncappedFlatRateBenefit(input: ComparisonInput, rules: TaxRules): number {
  const fraction = fractionOf(input, rules);
  const step = rules.listPriceRoundingStep;
  // The fraction is applied before rounding.
  const listPrice = Math.floor((input.grossListPrice * fraction) / step) * step;
  const monthlyRate =
    rules.monthlyFlatRate + rules.monthlyCommuteRate * Math.floor(input.commuteDistance);
  return MONTHS_PER_YEAR * monthlyRate * listPrice;
}

export function assessedCosts(input: ComparisonInput, rules: TaxRules): number {
  // Running costs of electric cars are not reduced.
  return input.capitalCosts * fractionOf(input, rules) + input.operatingCosts;
}

export function compareMethods(input: ComparisonInput, rules: TaxRules): ComparisonResult {
  validate(input);

  const privateShare = input.privateKilometers / input.totalKilometers;
  const commuteShare = commuteKilometers(input) / input.totalKilometers;
  const costs = assessedCosts(input, rules);

  const uncapped = uncappedFlatRateBenefit(input, rules);
  const flatRateBenefit = Math.min(uncapped, costs);
  const logbookBenefit = costs * (privateShare + commuteShare);
  const flatRateTax = flatRateBenefit * input.marginalTaxRate;
  const logbookTax = logbookBenefit * input.marginalTaxRate;
  const taxSaving = flatRateTax - logbookTax;

  return {
    privateShare,
    commuteShare,
    assessedCosts: costs,
    flatRateBenefit,
    isCapped: uncapped > costs,
    logbookBenefit,
    flatRateTax,
    logbookTax,
    taxSaving,
    netAdvantage: taxSaving - input.logbookCosts,
    breakEven: breakEvenShare(
      flatRateTax - input.logbookCosts,
      costs * input.marginalTaxRate,
      commuteShare,
    ),
  };
}

function breakEvenShare(margin: number, taxAtFullUse: number, commuteShare: number): BreakEven {
  if (margin <= 0 || taxAtFullUse === 0) return "never";
  const share = margin / taxAtFullUse - commuteShare;
  if (share <= TOLERANCE) return "never";
  if (share >= 1 - commuteShare - TOLERANCE) return "always";
  return share;
}

function fractionOf(input: ComparisonInput, rules: TaxRules): number {
  return assessedFraction(
    input.vehicleType,
    input.provisionPeriod,
    input.grossListPrice,
    rules,
  );
}

function validate(input: ComparisonInput): void {
  for (const [name, value] of Object.entries(input)) {
    if (typeof value === "number" && (!Number.isFinite(value) || value < 0)) {
      throw new RangeError(`${name} must be a non-negative number`);
    }
  }
  if (input.totalKilometers === 0) throw new RangeError("totalKilometers must be positive");
  if (input.privateKilometers + commuteKilometers(input) > input.totalKilometers + TOLERANCE) {
    throw new RangeError("private and commute kilometers must not exceed totalKilometers");
  }
  if (input.marginalTaxRate > 1) throw new RangeError("marginalTaxRate must not exceed 1");
}

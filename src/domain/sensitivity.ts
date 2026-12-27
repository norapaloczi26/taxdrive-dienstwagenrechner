import {
  annualLogbookCosts,
  assessedCosts,
  commuteKilometers,
  compareMethods,
  uncappedFlatRateBenefit,
  type ComparisonInput,
} from "./comparison";
import type { TaxRules } from "./taxRules";

export interface LogbookEffort {
  minutesPerWeek: number;
  hourlyValue: number;
  softwarePerMonth: number;
}

export interface Case {
  input: ComparisonInput;
  effort: LogbookEffort;
}

export type Factor = "privateShare" | "vehicleCosts" | "minutesPerWeek";

export interface SensitivityPoint {
  x: number;
  /** Tax under the flat-rate method. */
  flatRate: number;
  /** Tax under the logbook method plus logbook costs. */
  logbook: number;
}

export interface Crossing {
  x: number;
  /** Which method is cheaper just below this value. */
  cheaperBelow: "flatRate" | "logbook";
}

export interface Sensitivity {
  points: SensitivityPoint[];
  /** Value of the factor in the user's own case. */
  current: number;
  /** Factor values at which the cheaper method changes, in ascending order. */
  crossings: Crossing[];
}

const STEPS = 50;

function totalCosts(input: ComparisonInput): number {
  return input.capitalCosts + input.operatingCosts;
}

function currentValue({ input, effort }: Case, factor: Factor): number {
  switch (factor) {
    case "privateShare":
      return input.privateKilometers / input.totalKilometers;
    case "vehicleCosts":
      return totalCosts(input);
    case "minutesPerWeek":
      return effort.minutesPerWeek;
  }
}

/** Scales all vehicle costs in proportion, so their structure stays the same. */
function withTotalCosts(input: ComparisonInput, x: number): ComparisonInput {
  const total = totalCosts(input);
  if (total === 0) return { ...input, operatingCosts: x };
  return {
    ...input,
    capitalCosts: (input.capitalCosts / total) * x,
    operatingCosts: (input.operatingCosts / total) * x,
  };
}

function withValue({ input, effort }: Case, factor: Factor, x: number): ComparisonInput {
  switch (factor) {
    case "privateShare":
      return { ...input, privateKilometers: x * input.totalKilometers };
    case "vehicleCosts":
      return withTotalCosts(input, x);
    case "minutesPerWeek":
      return {
        ...input,
        logbookCosts: annualLogbookCosts(x, effort.hourlyValue, effort.softwarePerMonth),
      };
  }
}

/** Upper end of the examined range. It always includes the user's own case. */
function rangeEnd({ input }: Case, factor: Factor, current: number): number {
  switch (factor) {
    case "privateShare":
      // Commuting takes up part of the total distance.
      return Math.max(0, 1 - commuteKilometers(input) / input.totalKilometers);
    case "vehicleCosts":
      return Math.max(10_000, Math.ceil((current * 2) / 5_000) * 5_000);
    case "minutesPerWeek":
      return Math.max(60, Math.ceil((current * 2) / 30) * 30);
  }
}

/** Varies one factor and keeps everything else in the case unchanged. */
export function analyseSensitivity(base: Case, factor: Factor, rules: TaxRules): Sensitivity {
  const current = currentValue(base, factor);
  const end = rangeEnd(base, factor, current);

  const values = Array.from({ length: STEPS + 1 }, (_, index) => (index / STEPS) * end);
  if (factor === "vehicleCosts") {
    // Below this value the flat-rate benefit is limited to the costs, so the curve has a kink.
    const costsPerEuro = assessedCosts(withTotalCosts(base.input, 1), rules);
    const kink = uncappedFlatRateBenefit(base.input, rules) / costsPerEuro;
    if (kink > 0 && kink < end && !values.includes(kink)) values.push(kink);
    values.sort((a, b) => a - b);
  }

  const points = values.map((x): SensitivityPoint => {
    const input = withValue(base, factor, x);
    const result = compareMethods(input, rules);
    return { x, flatRate: result.flatRateTax, logbook: result.logbookTax + input.logbookCosts };
  });

  return { points, current, crossings: findCrossings(points) };
}

/** The curves are linear between neighbouring points, so interpolation is exact. */
function findCrossings(points: SensitivityPoint[]): Crossing[] {
  const crossings: Crossing[] = [];
  let previous: { x: number; gap: number } | null = null;
  for (const { x, flatRate, logbook } of points) {
    const gap = flatRate - logbook;
    // Points where both methods are equal do not say which one is cheaper.
    if (Math.abs(gap) < 1e-6) continue;
    if (previous && previous.gap > 0 !== gap > 0) {
      const position = previous.gap / (previous.gap - gap);
      crossings.push({
        x: previous.x + position * (x - previous.x),
        cheaperBelow: previous.gap > 0 ? "logbook" : "flatRate",
      });
    }
    previous = { x, gap };
  }
  return crossings;
}

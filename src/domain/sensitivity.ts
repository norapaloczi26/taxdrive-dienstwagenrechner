import {
  annualLogbookCosts,
  compareMethods,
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

export interface Sensitivity {
  points: SensitivityPoint[];
  /** Value of the factor in the user's own case. */
  current: number;
  /** Factor value at which both methods cost the same, or null if outside the range. */
  crossing: number | null;
}

const STEPS = 50;

export function currentValue({ input, effort }: Case, factor: Factor): number {
  switch (factor) {
    case "privateShare":
      return input.privateKilometers / input.totalKilometers;
    case "vehicleCosts":
      return input.totalVehicleCosts;
    case "minutesPerWeek":
      return effort.minutesPerWeek;
  }
}

function withValue({ input, effort }: Case, factor: Factor, x: number): ComparisonInput {
  switch (factor) {
    case "privateShare":
      return { ...input, privateKilometers: x * input.totalKilometers };
    case "vehicleCosts":
      return { ...input, totalVehicleCosts: x };
    case "minutesPerWeek":
      return {
        ...input,
        logbookCosts: annualLogbookCosts(x, effort.hourlyValue, effort.softwarePerMonth),
      };
  }
}

/** Upper end of the examined range. It always includes the user's own case. */
function rangeEnd(factor: Factor, current: number): number {
  switch (factor) {
    case "privateShare":
      return 1;
    case "vehicleCosts":
      return Math.max(10_000, Math.ceil((current * 2) / 5_000) * 5_000);
    case "minutesPerWeek":
      return Math.max(60, Math.ceil((current * 2) / 30) * 30);
  }
}

/** Varies one factor and keeps everything else in the case unchanged. */
export function analyseSensitivity(base: Case, factor: Factor, rules: TaxRules): Sensitivity {
  const current = currentValue(base, factor);
  const end = rangeEnd(factor, current);

  const points = Array.from({ length: STEPS + 1 }, (_, index): SensitivityPoint => {
    const x = (index / STEPS) * end;
    const input = withValue(base, factor, x);
    const result = compareMethods(input, rules);
    return { x, flatRate: result.flatRateTax, logbook: result.logbookTax + input.logbookCosts };
  });

  return { points, current, crossing: findCrossing(points) };
}

/** Both burdens are linear in every factor, so the end points determine the crossing exactly. */
function findCrossing(points: SensitivityPoint[]): number | null {
  const first = points[0]!;
  const last = points[points.length - 1]!;
  const gapStart = first.flatRate - first.logbook;
  const gapEnd = last.flatRate - last.logbook;
  if (gapStart === gapEnd) return null;
  const position = gapStart / (gapStart - gapEnd);
  if (position < 0 || position > 1) return null;
  return first.x + position * (last.x - first.x);
}

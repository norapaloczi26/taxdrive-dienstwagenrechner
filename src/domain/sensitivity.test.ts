import { describe, expect, it } from "vitest";
import { analyseSensitivity, type Case, type Factor } from "./sensitivity";
import { COMBUSTION_RULES } from "./taxRules";

const base: Case = {
  input: {
    grossListPrice: 50_000,
    totalVehicleCosts: 11_000,
    totalKilometers: 20_000,
    privateKilometers: 4_000,
    marginalTaxRate: 0.35,
    logbookCosts: 1_100,
  },
  effort: { minutesPerWeek: 30, hourlyValue: 40, softwarePerMonth: 5 },
};
const analyse = (factor: Factor, from: Case = base) =>
  analyseSensitivity(from, factor, COMBUSTION_RULES);

describe("analyseSensitivity", () => {
  // Hand calculations: 1,000 / 3,850; 1,000 / (0.35 * 0.2); (1,330 - 60) / 40 / 52 * 60
  it.each<[Factor, number, number]>([
    ["privateShare", 0.2, 0.25974],
    ["vehicleCosts", 11_000, 14_285.71429],
    ["minutesPerWeek", 30, 36.63462],
  ])("finds the crossing for %s", (factor, current, crossing) => {
    const result = analyse(factor);
    expect(result.current).toBeCloseTo(current);
    expect(result.crossing).toBeCloseTo(crossing, 4);
  });

  // Hypothesis H1: a lower private share lowers the logbook burden, the flat rate stays constant.
  it("supports H1", () => {
    const { points } = analyse("privateShare");
    points.slice(1).forEach((point, index) => {
      expect(point.logbook).toBeGreaterThan(points[index]!.logbook);
      expect(point.flatRate).toBeCloseTo(2_100);
    });
  });

  // Hypothesis H2: more documentation effort reduces the advantage of the logbook.
  it("supports H2", () => {
    const { points } = analyse("minutesPerWeek");
    points.slice(1).forEach((point, index) => {
      const previous = points[index]!;
      expect(point.flatRate - point.logbook).toBeLessThan(previous.flatRate - previous.logbook);
    });
  });

  it("returns no crossing when one method is always cheaper", () => {
    const expensive = { ...base, input: { ...base.input, logbookCosts: 3_000 } };
    expect(analyse("privateShare", expensive).crossing).toBeNull();
  });

  it("always covers the user's own case", () => {
    const long = { ...base, effort: { ...base.effort, minutesPerWeek: 200 } };
    const { points } = analyse("minutesPerWeek", long);
    expect(points[points.length - 1]!.x).toBeGreaterThanOrEqual(200);
  });
});

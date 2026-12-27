import { describe, expect, it } from "vitest";
import type { ComparisonInput } from "./comparison";
import { analyseSensitivity, type Case, type Factor } from "./sensitivity";
import { TAX_RULES } from "./taxRules";
import { REFERENCE_CASE } from "./testCase";

const change = (input: Partial<ComparisonInput>): Case => ({
  ...REFERENCE_CASE,
  input: { ...REFERENCE_CASE.input, ...input },
});
const analyse = (factor: Factor, from: Case = REFERENCE_CASE) =>
  analyseSensitivity(from, factor, TAX_RULES);

describe("analyseSensitivity", () => {
  // Hand calculations: 1,000 / 3,237.5 and (1,452.5 - 60) / 40 / 52 * 60
  it.each<[Factor, number, number]>([
    ["privateShare", 0.2, 0.30888],
    ["minutesPerWeek", 30, 40.16827],
  ])("finds the crossing for %s", (factor, current, crossing) => {
    const result = analyse(factor);
    expect(result.current).toBeCloseTo(current);
    expect(result.crossings).toHaveLength(1);
    expect(result.crossings[0]!.x).toBeCloseTo(crossing, 4);
    expect(result.crossings[0]!.cheaperBelow).toBe("logbook");
  });

  // Low costs limit the flat-rate benefit as well, so the logbook only pays off in between:
  // 1,100 / (0.35 * 0.8) and 1,000 / (0.35 * 0.2)
  it("finds both crossings for vehicle costs", () => {
    const { crossings } = analyse("vehicleCosts");
    expect(crossings.map((crossing) => crossing.cheaperBelow)).toEqual(["flatRate", "logbook"]);
    expect(crossings[0]!.x).toBeCloseTo(3_928.57143, 4);
    expect(crossings[1]!.x).toBeCloseTo(14_285.71429, 4);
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

  // Hypothesis H3: the type of drive changes the break-even point.
  it("supports H3", () => {
    const crossingFor = (vehicleType: ComparisonInput["vehicleType"]) =>
      analyse("privateShare", change({ vehicleType, logbookCosts: 200 })).crossings[0]!.x;
    const [combustion, hybrid, electric] = [
      crossingFor("combustion"),
      crossingFor("hybrid"),
      crossingFor("electric"),
    ];
    expect(combustion).toBeCloseTo(1_900 / 3_237.5, 4);
    expect(hybrid).toBeCloseTo(850 / 2_318.75, 4);
    expect(electric).toBeCloseTo(325 / 1_859.375, 4);
  });

  it("leaves room for the commute", () => {
    const { points } = analyse("privateShare", change({ commuteDistance: 20, commuteDays: 200 }));
    expect(points[points.length - 1]!.x).toBeCloseTo(0.6);
  });

  it("returns no crossing when one method is always cheaper", () => {
    expect(analyse("privateShare", change({ logbookCosts: 3_000 })).crossings).toEqual([]);
  });

  it("always covers the user's own case", () => {
    const long = {
      ...REFERENCE_CASE,
      effort: { ...REFERENCE_CASE.effort, minutesPerWeek: 200 },
    };
    const { points } = analyse("minutesPerWeek", long);
    expect(points[points.length - 1]!.x).toBeGreaterThanOrEqual(200);
  });
});

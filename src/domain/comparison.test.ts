import { describe, expect, it } from "vitest";
import {
  annualDepreciation,
  annualLogbookCosts,
  compareMethods,
  type ComparisonInput,
} from "./comparison";
import { TAX_RULES } from "./taxRules";
import { REFERENCE_CASE } from "./testCase";

const compare = (changes: Partial<ComparisonInput> = {}) =>
  compareMethods({ ...REFERENCE_CASE.input, ...changes }, TAX_RULES);

describe("combustion cars", () => {
  it("matches the example from the project concept (six-year depreciation)", () => {
    const result = compare({ capitalCosts: 7_000 });
    expect(result.flatRateBenefit).toBeCloseTo(6_000);
    expect(result.logbookBenefit).toBeCloseTo(2_200);
    expect(result.flatRateTax).toBeCloseTo(2_100);
    expect(result.logbookTax).toBeCloseTo(770);
    expect(result.netAdvantage).toBeCloseTo(230);
  });

  it("matches the reference case with eight-year depreciation", () => {
    expect(annualDepreciation(42_000, TAX_RULES)).toBe(5_250);
    const result = compare();
    expect(result.logbookBenefit).toBeCloseTo(1_850);
    expect(result.netAdvantage).toBeCloseTo(352.5);
  });

  it("rounds the list price down to full hundreds", () => {
    expect(compare({ grossListPrice: 50_099 }).flatRateBenefit).toBeCloseTo(6_000);
  });

  it("limits the flat-rate benefit to the actual costs", () => {
    const result = compare({ capitalCosts: 0 });
    expect(result.isCapped).toBe(true);
    expect(result.flatRateBenefit).toBe(4_000);
    expect(compare().isCapped).toBe(false);
  });
});

describe("commuting", () => {
  // 20 km one way on 200 days are 8,000 km, or 40 % of the total distance.
  const commute = { commuteDistance: 20, commuteDays: 200 };

  it("adds 0.03 % per kilometre and month to the flat rate", () => {
    // 6,000 + 12 * 0.0003 * 50,000 * 20 = 9,600, limited to the costs of 9,250
    expect(compare(commute).flatRateBenefit).toBeCloseTo(9_250);
    expect(compare({ ...commute, capitalCosts: 7_000 }).flatRateBenefit).toBeCloseTo(9_600);
  });

  it("rounds the distance down to full kilometres", () => {
    const costs = { capitalCosts: 7_000, commuteDays: 200 };
    expect(compare({ ...costs, commuteDistance: 20.9 }).flatRateBenefit).toBeCloseTo(9_600);
  });

  it("counts the commute as taxable distance in the logbook", () => {
    const result = compare(commute);
    expect(result.commuteShare).toBeCloseTo(0.4);
    expect(result.logbookBenefit).toBeCloseTo(9_250 * 0.6);
  });
});

describe("electric and hybrid cars", () => {
  it("uses a quarter for electric cars up to the price limit", () => {
    const result = compare({ vehicleType: "electric" });
    expect(result.flatRateBenefit).toBeCloseTo(1_500);
    expect(result.assessedCosts).toBeCloseTo(5_250 / 4 + 4_000);
  });

  it("matches the check calculation in docs/steuerregeln.md", () => {
    const result = compare({ vehicleType: "electric", capitalCosts: 7_000 });
    expect(result.logbookBenefit).toBeCloseTo(1_150);
  });

  it.each([
    ["2025-01", 70_000, 2_100],
    ["2025-01", 70_100, 4_200],
    ["2025-07", 100_000, 3_000],
    ["2025-07", 100_100, 6_000],
  ] as const)("period %s, list price %i", (provisionPeriod, grossListPrice, expected) => {
    const result = compare({
      vehicleType: "electric",
      provisionPeriod,
      grossListPrice,
      capitalCosts: 20_000,
    });
    expect(result.flatRateBenefit).toBeCloseTo(expected);
  });

  it("uses half for qualifying hybrids", () => {
    const result = compare({ vehicleType: "hybrid" });
    expect(result.flatRateBenefit).toBeCloseTo(3_000);
    expect(result.assessedCosts).toBeCloseTo(6_625);
  });

  it("rounds after applying the fraction", () => {
    // 45,300 / 4 = 11,325, rounded down to 11,300
    const result = compare({ vehicleType: "electric", grossListPrice: 45_300 });
    expect(result.flatRateBenefit).toBeCloseTo(1_356);
  });
});

describe("break-even", () => {
  it("finds the threshold with and without logbook costs", () => {
    expect(compare().breakEven).toBeCloseTo(1_000 / 3_237.5);
    expect(compare({ logbookCosts: 0 }).breakEven).toBeCloseTo(6_000 / 9_250);
  });

  it.each([
    ["without commuting", {}],
    ["with commuting", { commuteDistance: 10, commuteDays: 100 }],
    ["for a hybrid", { vehicleType: "hybrid", logbookCosts: 200 }],
  ] as const)("makes both methods equal at the threshold: %s", (_name, changes) => {
    const share = compare(changes).breakEven;
    expect(share).toBeTypeOf("number");
    const atThreshold = compare({ ...changes, privateKilometers: Number(share) * 20_000 });
    expect(atThreshold.netAdvantage).toBeCloseTo(0);
  });

  it("reports when there is no threshold", () => {
    expect(compare({ logbookCosts: 2_100 }).breakEven).toBe("never");
    expect(compare({ marginalTaxRate: 0 }).breakEven).toBe("never");
    expect(compare({ capitalCosts: 0, logbookCosts: 0 }).breakEven).toBe("always");
  });
});

describe("validation", () => {
  it.each([
    { totalKilometers: 0 },
    { privateKilometers: 20_001 },
    { commuteDistance: 50, commuteDays: 200 },
    { marginalTaxRate: 1.1 },
    { grossListPrice: Number.NaN },
    { logbookCosts: -1 },
  ])("rejects %j", (changes) => {
    expect(() => compare(changes)).toThrow(RangeError);
  });
});

describe("annualLogbookCosts", () => {
  it.each([
    ["reference case", 30, 5, 1_100],
    ["manual logbook", 45, 0, 1_560],
    ["digital logbook", 10, 10, 466.67],
  ])("matches the %s", (_name, minutes, software, expected) => {
    expect(annualLogbookCosts(minutes, 40, software)).toBeCloseTo(expected, 2);
  });
});

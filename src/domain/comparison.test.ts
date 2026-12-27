import { describe, expect, it } from "vitest";
import { annualLogbookCosts, compareMethods, type ComparisonInput } from "./comparison";
import { COMBUSTION_RULES } from "./taxRules";

// Reference case from the project concept, checked by hand.
const example: ComparisonInput = {
  grossListPrice: 50_000,
  totalVehicleCosts: 11_000,
  totalKilometers: 20_000,
  privateKilometers: 4_000,
  marginalTaxRate: 0.35,
  logbookCosts: 1_100,
};
const compare = (changes: Partial<ComparisonInput> = {}) =>
  compareMethods({ ...example, ...changes }, COMBUSTION_RULES);

describe("compareMethods", () => {
  it("matches the reference case", () => {
    const result = compare();
    expect(result.privateShare).toBeCloseTo(0.2);
    expect(result.flatRateBenefit).toBeCloseTo(6_000);
    expect(result.logbookBenefit).toBeCloseTo(2_200);
    expect(result.flatRateTax).toBeCloseTo(2_100);
    expect(result.logbookTax).toBeCloseTo(770);
    expect(result.taxSaving).toBeCloseTo(1_330);
    expect(result.netAdvantage).toBeCloseTo(230);
  });

  it("rounds the list price down to full hundreds", () => {
    expect(compare({ grossListPrice: 50_099 }).flatRateBenefit).toBeCloseTo(6_000);
  });

  it("rejects invalid input", () => {
    expect(() => compare({ totalKilometers: 0 })).toThrow(RangeError);
    expect(() => compare({ privateKilometers: 20_001 })).toThrow(RangeError);
    expect(() => compare({ marginalTaxRate: 1.1 })).toThrow(RangeError);
    expect(() => compare({ grossListPrice: Number.NaN })).toThrow(RangeError);
    expect(() => compare({ logbookCosts: -1 })).toThrow(RangeError);
  });
});

describe("break-even", () => {
  it("finds the threshold with and without logbook costs", () => {
    expect(compare().breakEven).toBeCloseTo(1_000 / 3_850);
    expect(compare({ logbookCosts: 0 }).breakEven).toBeCloseTo(6_000 / 11_000);
  });

  it("makes both methods equal at the threshold", () => {
    const share = compare().breakEven as number;
    expect(compare({ privateKilometers: share * 20_000 }).netAdvantage).toBeCloseTo(0);
  });

  it("reports when there is no threshold", () => {
    expect(compare({ logbookCosts: 2_100 }).breakEven).toBe("never");
    expect(compare({ totalVehicleCosts: 2_000 }).breakEven).toBe("always");
    expect(compare({ marginalTaxRate: 0 }).breakEven).toBe("never");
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

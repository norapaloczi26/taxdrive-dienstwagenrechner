import { describe, expect, it } from "vitest";
import { TAX_RULES } from "../domain/taxRules";
import { REFERENCE_CASE } from "../domain/testCase";
import { EXAMPLE_VALUES, readForm, type FormValues } from "./fields";
import { parseGermanNumber } from "./parseNumber";

const read = (changes: Partial<FormValues> = {}) =>
  readForm({ ...EXAMPLE_VALUES, ...changes }, TAX_RULES);

describe("parseGermanNumber", () => {
  it.each([
    ["50000", 50_000],
    ["50.000", 50_000],
    ["1.250,50", 1_250.5],
    [" 0,5 ", 0.5],
  ])("reads %j", (text, expected) => {
    expect(parseGermanNumber(text)).toBe(expected);
  });

  // "0.5" is ambiguous in German notation, so it must not silently become 5.
  it.each(["", "abc", "-5", "0.5", "50.00", "1,2,3", "1e5"])("rejects %j", (text) => {
    expect(parseGermanNumber(text)).toBeNull();
  });
});

describe("readForm", () => {
  it("builds the reference case from the example values", () => {
    expect(read({ commuteDays: "0" })).toEqual(REFERENCE_CASE);
  });

  it("uses leasing costs instead of depreciation", () => {
    const result = read({ financing: "leasing", acquisitionPrice: "" });
    expect("input" in result && result.input.capitalCosts).toBe(6_000);
  });

  it.each<[string, Partial<FormValues>, string]>([
    ["empty field", { insurance: "" }, "insurance"],
    ["zero mileage", { totalKilometers: "0" }, "totalKilometers"],
    ["too many private kilometers", { privateKilometers: "20.001" }, "privateKilometers"],
    ["commute too long", { commuteDistance: "41" }, "commuteDistance"],
    ["too many days", { commuteDays: "367" }, "commuteDays"],
    ["tax rate above 100 %", { marginalTaxRate: "101" }, "marginalTaxRate"],
  ])("reports only the affected field: %s", (_name, changes, field) => {
    const result = read(changes);
    expect("errors" in result && Object.keys(result.errors)).toEqual([field]);
  });
});

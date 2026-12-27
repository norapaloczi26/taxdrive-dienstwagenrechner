import type { Case } from "./sensitivity";

/** Reference case used in the tests: 42,000 EUR purchase price depreciated over eight years. */
export const REFERENCE_CASE: Case = {
  input: {
    vehicleType: "combustion",
    provisionPeriod: "2025-07",
    grossListPrice: 50_000,
    capitalCosts: 5_250,
    operatingCosts: 4_000,
    totalKilometers: 20_000,
    privateKilometers: 4_000,
    commuteDistance: 0,
    commuteDays: 0,
    marginalTaxRate: 0.35,
    logbookCosts: 1_100,
  },
  effort: { minutesPerWeek: 30, hourlyValue: 40, softwarePerMonth: 5 },
};

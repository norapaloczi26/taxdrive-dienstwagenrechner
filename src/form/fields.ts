import { annualDepreciation, annualLogbookCosts } from "../domain/comparison";
import type { Case } from "../domain/sensitivity";
import type { ProvisionPeriod, TaxRules, VehicleType } from "../domain/taxRules";
import { parseGermanNumber } from "./parseNumber";

export const FIELDS = {
  grossListPrice: { label: "Bruttolistenpreis", unit: "€", example: "50.000" },
  acquisitionPrice: { label: "Anschaffungskosten inkl. USt.", unit: "€", example: "42.000" },
  leasingCosts: { label: "Leasingkosten inkl. USt.", unit: "€ / Jahr", example: "6.000" },
  energy: { label: "Kraftstoff oder Strom", unit: "€ / Jahr", example: "2.000" },
  insurance: { label: "Versicherung", unit: "€ / Jahr", example: "900" },
  vehicleTax: { label: "Kfz-Steuer", unit: "€ / Jahr", example: "200" },
  maintenance: { label: "Wartung und Reparatur", unit: "€ / Jahr", example: "900" },
  totalKilometers: { label: "Gesamtfahrleistung", unit: "km / Jahr", example: "20.000" },
  privateKilometers: { label: "Davon privat, ohne Arbeitsweg", unit: "km / Jahr", example: "4.000" },
  commuteDistance: { label: "Einfacher Arbeitsweg", unit: "km", example: "0" },
  commuteDays: { label: "Fahrten zur Arbeit", unit: "Tage / Jahr", example: "200" },
  marginalTaxRate: { label: "Grenzsteuersatz", unit: "%", example: "35" },
  minutesPerWeek: { label: "Zeitaufwand", unit: "Min. / Woche", example: "30" },
  hourlyValue: { label: "Wert einer Arbeitsstunde", unit: "€", example: "40" },
  softwarePerMonth: { label: "Fahrtenbuch-Software", unit: "€ / Monat", example: "5" },
} as const;

export type FieldName = keyof typeof FIELDS;
export type Financing = "purchase" | "leasing";

export const CHOICES = {
  vehicleType: {
    label: "Antrieb",
    options: {
      combustion: "Verbrenner",
      electric: "Elektro",
      hybrid: "Plug-in-Hybrid (begünstigt)",
    } satisfies Record<VehicleType, string>,
  },
  provisionPeriod: {
    label: "Angeschafft und erstmals überlassen",
    options: {
      "2025-07": "ab 01.07.2025",
      "2025-01": "01.01.2025 bis 30.06.2025",
    } satisfies Record<ProvisionPeriod, string>,
  },
  financing: {
    label: "Finanzierung durch den Arbeitgeber",
    options: { purchase: "Kauf", leasing: "Leasing" } satisfies Record<Financing, string>,
  },
} as const;

export type ChoiceName = keyof typeof CHOICES;

export interface Choices {
  vehicleType: VehicleType;
  provisionPeriod: ProvisionPeriod;
  financing: Financing;
}

export type FormValues = Record<FieldName, string> & Choices;
export type FormErrors = Partial<Record<FieldName, string>>;

const FIELD_NAMES = Object.keys(FIELDS) as FieldName[];

export const EXAMPLE_VALUES: FormValues = {
  ...(Object.fromEntries(FIELD_NAMES.map((name) => [name, FIELDS[name].example])) as Record<
    FieldName,
    string
  >),
  vehicleType: "combustion",
  provisionPeriod: "2025-07",
  financing: "purchase",
};

/** Hidden fields are neither shown nor validated. */
export function isVisible(name: FieldName | ChoiceName, values: Choices): boolean {
  switch (name) {
    case "acquisitionPrice":
      return values.financing === "purchase";
    case "leasingCosts":
      return values.financing === "leasing";
    case "provisionPeriod":
      // The period only changes the price limit for electric cars.
      return values.vehicleType === "electric";
    default:
      return true;
  }
}

export type FormResult = Case | { errors: FormErrors };

/** Turns the raw form text into calculation input, or reports one error per invalid field. */
export function readForm(values: FormValues, rules: TaxRules): FormResult {
  const errors: FormErrors = {};
  const numbers = {} as Record<FieldName, number>;

  for (const name of FIELD_NAMES) {
    if (!isVisible(name, values)) continue;
    const value = parseGermanNumber(values[name]);
    if (value === null) errors[name] = "Bitte eine Zahl eingeben, z. B. 1.250,50.";
    else numbers[name] = value;
  }

  const commute = 2 * numbers.commuteDistance * numbers.commuteDays;
  if (numbers.totalKilometers === 0) {
    errors.totalKilometers = "Die Fahrleistung muss größer als 0 sein.";
  } else if (numbers.privateKilometers > numbers.totalKilometers) {
    errors.privateKilometers = "Darf die Gesamtfahrleistung nicht übersteigen.";
  } else if (numbers.privateKilometers + commute > numbers.totalKilometers) {
    errors.commuteDistance =
      "Arbeitsweg (hin und zurück) und Privatfahrten übersteigen die Gesamtfahrleistung.";
  }
  if (numbers.commuteDays > 366) errors.commuteDays = "Darf höchstens 366 Tage betragen.";
  if (numbers.marginalTaxRate > 100) {
    errors.marginalTaxRate = "Darf höchstens 100 % betragen.";
  }

  if (Object.keys(errors).length > 0) return { errors };

  return {
    input: {
      vehicleType: values.vehicleType,
      provisionPeriod: values.provisionPeriod,
      grossListPrice: numbers.grossListPrice,
      capitalCosts:
        values.financing === "purchase"
          ? annualDepreciation(numbers.acquisitionPrice, rules)
          : numbers.leasingCosts,
      operatingCosts:
        numbers.energy + numbers.insurance + numbers.vehicleTax + numbers.maintenance,
      totalKilometers: numbers.totalKilometers,
      privateKilometers: numbers.privateKilometers,
      commuteDistance: numbers.commuteDistance,
      commuteDays: numbers.commuteDays,
      marginalTaxRate: numbers.marginalTaxRate / 100,
      logbookCosts: annualLogbookCosts(
        numbers.minutesPerWeek,
        numbers.hourlyValue,
        numbers.softwarePerMonth,
      ),
    },
    effort: {
      minutesPerWeek: numbers.minutesPerWeek,
      hourlyValue: numbers.hourlyValue,
      softwarePerMonth: numbers.softwarePerMonth,
    },
  };
}

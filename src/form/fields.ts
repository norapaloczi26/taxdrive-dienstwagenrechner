import { annualLogbookCosts } from "../domain/comparison";
import type { Case } from "../domain/sensitivity";
import { parseGermanNumber } from "./parseNumber";

export const FIELDS = {
  grossListPrice: { label: "Bruttolistenpreis", unit: "€", example: "50.000" },
  depreciation: { label: "Abschreibung oder Leasingkosten", unit: "€ / Jahr", example: "7.000" },
  insurance: { label: "Versicherung", unit: "€ / Jahr", example: "900" },
  vehicleTax: { label: "Kfz-Steuer", unit: "€ / Jahr", example: "200" },
  fuel: { label: "Kraftstoff", unit: "€ / Jahr", example: "2.000" },
  maintenance: { label: "Wartung und Reparatur", unit: "€ / Jahr", example: "900" },
  totalKilometers: { label: "Gesamtfahrleistung", unit: "km / Jahr", example: "20.000" },
  privateKilometers: { label: "Davon privat", unit: "km / Jahr", example: "4.000" },
  marginalTaxRate: { label: "Grenzsteuersatz", unit: "%", example: "35" },
  minutesPerWeek: { label: "Zeitaufwand", unit: "Min. / Woche", example: "30" },
  hourlyValue: { label: "Wert einer Arbeitsstunde", unit: "€", example: "40" },
  softwarePerMonth: { label: "Fahrtenbuch-Software", unit: "€ / Monat", example: "5" },
} as const;

export type FieldName = keyof typeof FIELDS;
export type FormValues = Record<FieldName, string>;
export type FormErrors = Partial<Record<FieldName, string>>;

export const FIELD_NAMES = Object.keys(FIELDS) as FieldName[];

export const EXAMPLE_VALUES = Object.fromEntries(
  FIELD_NAMES.map((name) => [name, FIELDS[name].example]),
) as FormValues;

export type FormResult = Case | { errors: FormErrors };

/** Turns the raw form text into calculation input, or reports one error per invalid field. */
export function readForm(values: FormValues): FormResult {
  const errors: FormErrors = {};
  const numbers = {} as Record<FieldName, number>;

  for (const name of FIELD_NAMES) {
    const value = parseGermanNumber(values[name]);
    if (value === null) errors[name] = "Bitte eine Zahl eingeben, z. B. 1.250,50.";
    else numbers[name] = value;
  }

  if (numbers.totalKilometers === 0) {
    errors.totalKilometers = "Die Fahrleistung muss größer als 0 sein.";
  } else if (numbers.privateKilometers > numbers.totalKilometers) {
    errors.privateKilometers = "Darf die Gesamtfahrleistung nicht übersteigen.";
  }
  if (numbers.marginalTaxRate > 100) {
    errors.marginalTaxRate = "Darf höchstens 100 % betragen.";
  }

  if (Object.keys(errors).length > 0) return { errors };

  return {
    input: {
      grossListPrice: numbers.grossListPrice,
      totalVehicleCosts:
        numbers.depreciation +
        numbers.insurance +
        numbers.vehicleTax +
        numbers.fuel +
        numbers.maintenance,
      totalKilometers: numbers.totalKilometers,
      privateKilometers: numbers.privateKilometers,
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

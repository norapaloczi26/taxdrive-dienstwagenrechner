import { annualLogbookCosts, compareMethods } from "./domain/comparison";
import { COMBUSTION_RULES } from "./domain/taxRules";

const euro = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

// Fixed example values until the input form is implemented.
const logbookCosts = annualLogbookCosts(30, 40, 5);
const result = compareMethods(
  {
    grossListPrice: 50_000,
    totalVehicleCosts: 11_000,
    totalKilometers: 20_000,
    privateKilometers: 4_000,
    marginalTaxRate: 0.35,
    logbookCosts,
  },
  COMBUSTION_RULES,
);

const rows = [
  ["Geldwerter Vorteil pro Jahr", result.flatRateBenefit, result.logbookBenefit],
  ["Geschätzte Einkommensteuer", result.flatRateTax, result.logbookTax],
  ["Dokumentationskosten", 0, logbookCosts],
  ["Gesamtbelastung", result.flatRateTax, result.logbookTax + logbookCosts],
] as const;

export function App() {
  return (
    <main className="mx-auto max-w-3xl p-6 text-slate-800">
      <h1 className="text-3xl font-bold text-emerald-800">TaxDrive</h1>
      <p className="mt-1 text-lg">Dienstwagenrechner</p>
      <h2 className="mt-8 text-xl font-semibold">Beispielrechnung</h2>
      <table className="mt-3 w-full text-left">
        <thead className="bg-emerald-800 text-white">
          <tr>
            <th className="p-2">Position</th>
            <th className="p-2 text-right">1-%-Regelung</th>
            <th className="p-2 text-right">Fahrtenbuch</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, flatRate, logbook]) => (
            <tr key={label} className="border-b border-slate-200">
              <th className="p-2 font-normal">{label}</th>
              <td className="p-2 text-right">{euro.format(flatRate)}</td>
              <td className="p-2 text-right">{euro.format(logbook)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 rounded bg-emerald-50 p-3 font-semibold text-emerald-900">
        Wirtschaftlicher Vorteil des Fahrtenbuchs: {euro.format(result.netAdvantage)} pro Jahr
      </p>
      <p className="mt-4 text-sm text-slate-600">
        Vereinfachtes Modell. Die Schätzung ersetzt keine Steuerberatung.
      </p>
    </main>
  );
}

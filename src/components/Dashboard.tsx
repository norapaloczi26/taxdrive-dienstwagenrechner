import type { BreakEven, ComparisonInput, ComparisonResult } from "../domain/comparison";
import { euro, percent } from "../format";

function recommendation(netAdvantage: number): string {
  // Differences below half a euro would be displayed as 0 €.
  if (Math.abs(netAdvantage) < 0.5) return "Beide Methoden sind wirtschaftlich gleichwertig.";
  const method = netAdvantage > 0 ? "Das Fahrtenbuch" : "Die 1-%-Regelung";
  return `${method} ist um ${euro.format(Math.abs(netAdvantage))} pro Jahr günstiger.`;
}

function breakEvenText(breakEven: BreakEven): string {
  if (breakEven === "never") return "Das Fahrtenbuch lohnt sich bei keinem Privatanteil.";
  if (breakEven === "always") return "Das Fahrtenbuch lohnt sich bei jedem Privatanteil.";
  return `Das Fahrtenbuch lohnt sich bis zu einem Privatanteil von ${percent.format(breakEven)}.`;
}

interface Props {
  input: ComparisonInput;
  result: ComparisonResult;
}

export function Dashboard({ input, result }: Props) {
  const rows = [
    ["Geldwerter Vorteil", result.flatRateBenefit, result.logbookBenefit],
    ["Geschätzte Einkommensteuer", result.flatRateTax, result.logbookTax],
    ["Dokumentationskosten", 0, input.logbookCosts],
  ] as const;

  return (
    <div className="space-y-6">
      <div role="status" className="rounded-lg bg-emerald-800 p-5 text-white">
        <p className="text-xl font-semibold">{recommendation(result.netAdvantage)}</p>
        <p className="mt-2">{breakEvenText(result.breakEven)}</p>
      </div>

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Figure label="Privatanteil" value={percent.format(result.privateShare)} />
        <Figure label="Anteil Arbeitsweg" value={percent.format(result.commuteShare)} />
        <Figure label="Angesetzte Fahrzeugkosten" value={euro.format(result.assessedCosts)} />
        <Figure label="Steuerersparnis Fahrtenbuch" value={euro.format(result.taxSaving)} />
      </dl>

      <table className="w-full bg-white text-left tabular-nums">
        <caption className="pb-2 text-left font-semibold">Vergleich pro Jahr</caption>
        <thead className="bg-emerald-800 text-white">
          <tr>
            <th scope="col" className="p-2">Position</th>
            <th scope="col" className="p-2 text-right">1-%-Regelung</th>
            <th scope="col" className="p-2 text-right">Fahrtenbuch</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, flatRate, logbook]) => (
            <tr key={label} className="border-b border-slate-200">
              <th scope="row" className="p-2 font-normal">{label}</th>
              <td className="p-2 text-right">{euro.format(flatRate)}</td>
              <td className="p-2 text-right">{euro.format(logbook)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-emerald-50 font-semibold">
          <tr>
            <th scope="row" className="p-2">Steuer und Dokumentation</th>
            <td className="p-2 text-right">{euro.format(result.flatRateTax)}</td>
            <td className="p-2 text-right">
              {euro.format(result.logbookTax + input.logbookCosts)}
            </td>
          </tr>
        </tfoot>
      </table>

      {(input.vehicleType !== "combustion" || result.isCapped) && (
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
          {input.vehicleType !== "combustion" && (
            <li>
              Listenpreis und Abschreibung oder Leasing sind nur anteilig angesetzt, laufende Kosten
              in voller Höhe.
            </li>
          )}
          {result.isCapped && (
            <li>
              Kostendeckelung: Der pauschale Wert ist auf die angesetzten Fahrzeugkosten begrenzt.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <dt className="text-sm text-slate-600">{label}</dt>
      <dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

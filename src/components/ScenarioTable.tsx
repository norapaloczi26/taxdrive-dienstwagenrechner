import { useState } from "react";
import { annualLogbookCosts, compareMethods } from "../domain/comparison";
import type { Case } from "../domain/sensitivity";
import type { TaxRules } from "../domain/taxRules";
import { parseGermanNumber } from "../form/parseNumber";
import { euro } from "../format";

const LOGBOOKS = [
  { key: "manual", label: "Manuelles Fahrtenbuch" },
  { key: "digital", label: "Digitales Fahrtenbuch" },
] as const;

type LogbookKey = (typeof LOGBOOKS)[number]["key"];
type Assumptions = Record<LogbookKey, { minutes: string; software: string }>;

// Fictional assumptions from the project concept.
const DEFAULTS: Assumptions = {
  manual: { minutes: "45", software: "0" },
  digital: { minutes: "10", software: "10" },
};

const ASSUMPTION_ROWS = [
  { field: "minutes", label: "Zeitaufwand (Min. / Woche)" },
  { field: "software", label: "Software (€ / Monat)" },
] as const;

interface Props {
  base: Case;
  rules: TaxRules;
}

export function ScenarioTable({ base, rules }: Props) {
  const [assumptions, setAssumptions] = useState(DEFAULTS);
  const { flatRateTax } = compareMethods(base.input, rules);

  const scenarios = LOGBOOKS.map(({ key }) => {
    const minutes = parseGermanNumber(assumptions[key].minutes);
    const software = parseGermanNumber(assumptions[key].software);
    if (minutes === null || software === null) return null;
    const { hourlyValue } = base.effort;
    const logbookCosts = annualLogbookCosts(minutes, hourlyValue, software);
    const result = compareMethods({ ...base.input, logbookCosts }, rules);
    return {
      tax: result.logbookTax,
      timeCosts: annualLogbookCosts(minutes, hourlyValue, 0),
      softwareCosts: annualLogbookCosts(0, hourlyValue, software),
      total: result.logbookTax + logbookCosts,
      advantage: result.netAdvantage,
    };
  });

  const rows = [
    { label: "Einkommensteuer", flatRate: flatRateTax, field: "tax" },
    { label: "Opportunitätskosten", flatRate: 0, field: "timeCosts" },
    { label: "Softwarekosten", flatRate: 0, field: "softwareCosts" },
    { label: "Gesamtbelastung", flatRate: flatRateTax, field: "total" },
    { label: "Vorteil gegenüber der 1-%-Regelung", flatRate: null, field: "advantage" },
  ] as const;

  return (
    <section aria-labelledby="scenario-title" className="break-inside-avoid">
      <h2 id="scenario-title" className="text-xl font-semibold">
        Szenarienvergleich
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        <span className="print:hidden">Annahmen für beide Fahrtenbücher anpassbar. </span>
        Alle übrigen Werte stammen aus den Angaben zum Fahrzeug.
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full bg-white text-left tabular-nums">
          <thead className="bg-emerald-800 text-white">
            <tr>
              <th scope="col" className="p-2">Position pro Jahr</th>
              <th scope="col" className="p-2 text-right whitespace-nowrap">1-%-Regelung</th>
              {LOGBOOKS.map(({ key, label }) => (
                <th key={key} scope="col" className="p-2 text-right">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ASSUMPTION_ROWS.map(({ field, label }) => (
              <tr key={field} className="border-b border-slate-200">
                <th scope="row" className="p-2 font-normal">{label}</th>
                <td className="p-2 text-right">–</td>
                {LOGBOOKS.map((logbook) => {
                  const value = assumptions[logbook.key][field];
                  return (
                    <td key={logbook.key} className="p-2 text-right">
                      <input
                        type="text"
                        inputMode="decimal"
                        aria-label={`${logbook.label}: ${label}`}
                        aria-invalid={parseGermanNumber(value) === null}
                        value={value}
                        onChange={(event) => {
                          const next = event.target.value;
                          setAssumptions((all) => ({
                            ...all,
                            [logbook.key]: { ...all[logbook.key], [field]: next },
                          }));
                        }}
                        className="w-20 rounded border border-slate-400 px-2 py-1 text-right print:border-0 print:p-0 aria-invalid:border-red-600 aria-invalid:bg-red-50"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
            {rows.map(({ label, flatRate, field }) => (
              <tr
                key={field}
                className={`border-b border-slate-200 ${field === "total" ? "bg-emerald-50 font-semibold" : ""}`}
              >
                <th scope="row" className={`p-2 ${field === "total" ? "" : "font-normal"}`}>
                  {label}
                </th>
                <td className="p-2 text-right">{flatRate === null ? "–" : euro.format(flatRate)}</td>
                {scenarios.map((scenario, index) => (
                  <td key={LOGBOOKS[index]!.key} className="p-2 text-right">
                    {scenario ? euro.format(scenario[field]) : "–"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

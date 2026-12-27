import type { Dispatch, SetStateAction } from "react";
import { compareMethods } from "../domain/comparison";
import { TAX_RULES } from "../domain/taxRules";
import { EXAMPLE_VALUES, readForm, type FormValues } from "../form/fields";
import { Dashboard } from "./Dashboard";
import { InputForm } from "./InputForm";
import { ReportHeader, ReportNotes } from "./ReportDetails";
import { ScenarioTable } from "./ScenarioTable";
import { SensitivityChart } from "./SensitivityChart";

interface Props {
  values: FormValues;
  setValues: Dispatch<SetStateAction<FormValues>>;
}

export function Calculator({ values, setValues }: Props) {
  const form = readForm(values, TAX_RULES);

  return (
    <main className="mx-auto max-w-6xl px-6 py-8 print:max-w-none print:p-0">
      <ReportHeader values={values} />
      <div className="flex flex-wrap items-end justify-between gap-3 print:hidden">
        <h1 className="text-2xl font-bold">1-%-Regelung oder Fahrtenbuch?</h1>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setValues(EXAMPLE_VALUES)}
            className="rounded border border-emerald-800 px-3 py-2 text-emerald-800 hover:bg-emerald-50"
          >
            Beispielwerte laden
          </button>
          <button
            type="button"
            disabled={"errors" in form}
            onClick={() => window.print()}
            className="rounded bg-emerald-800 px-3 py-2 text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            Bericht drucken oder als PDF speichern
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[22rem_1fr] print:block">
        <div className="print:hidden">
          <InputForm
            values={values}
            errors={"errors" in form ? form.errors : {}}
            onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))}
          />
        </div>
        <section aria-label="Ergebnis" className="min-w-0">
          {"input" in form ? (
            <div className="space-y-8">
              <Dashboard input={form.input} result={compareMethods(form.input, TAX_RULES)} />
              <SensitivityChart base={form} rules={TAX_RULES} />
              <ScenarioTable base={form} rules={TAX_RULES} />
              <ReportNotes />
            </div>
          ) : (
            <p role="status" className="rounded-lg border border-red-300 bg-red-50 p-4">
              Bitte die markierten Eingaben korrigieren, um das Ergebnis zu sehen.
            </p>
          )}
          <p className="mt-6 text-sm text-slate-600">
            Vereinfachtes Modell für Arbeitnehmer bei ganzjähriger Überlassung ab 2025. Der
            Arbeitsweg ist pauschal mit 0,03 % angesetzt. Die Entfernungspauschale ist bei beiden
            Methoden gleich und deshalb nicht enthalten.
          </p>
        </section>
      </div>
    </main>
  );
}

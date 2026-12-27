import { useState } from "react";
import { Dashboard } from "./components/Dashboard";
import { InputForm } from "./components/InputForm";
import { ScenarioTable } from "./components/ScenarioTable";
import { SensitivityChart } from "./components/SensitivityChart";
import { compareMethods } from "./domain/comparison";
import { COMBUSTION_RULES } from "./domain/taxRules";
import { EXAMPLE_VALUES, readForm } from "./form/fields";

export function App() {
  const [values, setValues] = useState(EXAMPLE_VALUES);
  const form = readForm(values);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <main className="mx-auto max-w-6xl p-6">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-emerald-800">TaxDrive</h1>
            <p className="mt-1 text-lg">Dienstwagenrechner: 1-%-Regelung oder Fahrtenbuch?</p>
          </div>
          <button
            type="button"
            onClick={() => setValues(EXAMPLE_VALUES)}
            className="rounded border border-emerald-800 px-3 py-2 text-emerald-800 hover:bg-emerald-50"
          >
            Beispielwerte laden
          </button>
        </header>

        <div className="mt-6 grid gap-8 lg:grid-cols-[22rem_1fr]">
          <InputForm
            values={values}
            errors={"errors" in form ? form.errors : {}}
            onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))}
          />
          <section aria-label="Ergebnis" className="min-w-0">
            {"input" in form ? (
              <div className="space-y-8">
                <Dashboard
                  input={form.input}
                  result={compareMethods(form.input, COMBUSTION_RULES)}
                />
                <SensitivityChart base={form} rules={COMBUSTION_RULES} />
                <ScenarioTable base={form} rules={COMBUSTION_RULES} />
              </div>
            ) : (
              <p role="status" className="rounded-lg border border-red-300 bg-red-50 p-4">
                Bitte die markierten Eingaben korrigieren, um das Ergebnis zu sehen.
              </p>
            )}
            <p className="mt-6 text-sm text-slate-600">
              Vereinfachtes Modell für Verbrenner bei ganzjähriger Überlassung an Arbeitnehmer, ohne
              Arbeitsweg. Die Schätzung ersetzt keine Steuerberatung.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}

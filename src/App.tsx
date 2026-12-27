import { useEffect, useState } from "react";
import { Calculator } from "./components/Calculator";
import { Landing } from "./components/Landing";
import { EXAMPLE_VALUES } from "./form/fields";
import { CALCULATOR_HASH, useHash } from "./useHash";

export function App() {
  const showCalculator = useHash() === CALCULATOR_HASH;
  // Kept here so the input survives a visit to the start page.
  const [values, setValues] = useState(EXAMPLE_VALUES);

  // Braces matter: newer browsers return a promise from scrollTo.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [showCalculator]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800 print:bg-white">
      <header className="print:hidden border-b border-slate-200 bg-white">
        <nav
          aria-label="Hauptnavigation"
          className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3"
        >
          <a href="#" className="text-xl font-bold text-emerald-800">
            TaxDrive
          </a>
          <a
            href={CALCULATOR_HASH}
            aria-current={showCalculator ? "page" : undefined}
            className="py-1 text-emerald-800 hover:underline aria-[current=page]:font-semibold"
          >
            Rechner
          </a>
        </nav>
      </header>
      <div className="grow">
        {showCalculator ? <Calculator values={values} setValues={setValues} /> : <Landing />}
      </div>
      <footer className="print:hidden border-t border-slate-200 bg-white">
        <p className="mx-auto max-w-6xl px-6 py-5 text-sm text-slate-600">
          TaxDrive ist ein Prototyp aus einer Projektarbeit. Die Ergebnisse sind Schätzungen und
          ersetzen keine Steuerberatung.
        </p>
      </footer>
    </div>
  );
}

import { CALCULATOR_HASH } from "../useHash";

const FEATURES = [
  {
    title: "Beide Methoden im Vergleich",
    text: "Geldwerter Vorteil und geschätzte Steuer nach 1-%-Regelung und Fahrtenbuch, auch für Elektro- und Hybridfahrzeuge.",
  },
  {
    title: "Ihr Aufwand zählt mit",
    text: "Ein Fahrtenbuch kostet Zeit und oft auch Software. TaxDrive rechnet beides in Euro um.",
  },
  {
    title: "Der Break-even auf einen Blick",
    text: "Interaktive Diagramme zeigen, ab wann sich der Wechsel der Methode lohnt.",
  },
];

const STEPS = [
  "Fahrzeug, Kosten und Fahrten eingeben",
  "Aufwand für das Fahrtenbuch einschätzen",
  "Ergebnis vergleichen und Szenarien testen",
];

export function Landing() {
  return (
    <main>
      <section className="bg-emerald-50">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-14 lg:grid-cols-2 lg:py-20">
          <div>
            <h1 className="text-4xl leading-tight font-bold text-emerald-950 sm:text-5xl">
              Lohnt sich ein Fahrtenbuch für Ihren Dienstwagen?
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-700">
              TaxDrive vergleicht die 1-%-Regelung mit der Fahrtenbuchmethode. Mit Steuer, Zeit und
              Kosten, damit am Ende die ganze Rechnung stimmt.
            </p>
            <a
              href={CALCULATOR_HASH}
              className="mt-8 inline-block rounded-lg bg-emerald-800 px-6 py-3 text-lg font-semibold text-white hover:bg-emerald-900"
            >
              Jetzt berechnen
            </a>
            <p className="mt-3 text-sm text-slate-600">
              Ohne Anmeldung. Ihre Eingaben bleiben im Browser.
            </p>
          </div>
          <CarIllustration />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-14">
        <h2 className="text-2xl font-bold">Mehr als ein Steuerrechner</h2>
        <ul className="mt-6 grid gap-5 md:grid-cols-3">
          {FEATURES.map(({ title, text }) => (
            <li key={title} className="rounded-lg border border-slate-200 bg-white p-5">
              <h3 className="text-lg font-semibold text-emerald-800">{title}</h3>
              <p className="mt-2 text-slate-700">{text}</p>
            </li>
          ))}
        </ul>

        <h2 className="mt-14 text-2xl font-bold">So funktioniert es</h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step} className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-800 font-semibold text-white"
              >
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}

function CarIllustration() {
  return (
    <svg viewBox="0 0 480 300" aria-hidden="true" className="mx-auto w-full max-w-lg">
      <circle cx="378" cy="72" r="34" fill="#fcd34d" />
      <path d="M0 210 Q90 110 200 190 T480 150 V250 H0 Z" fill="#a7f3d0" />
      <path d="M0 230 Q150 160 290 215 T480 195 V260 H0 Z" fill="#6ee7b7" />
      <rect y="238" width="480" height="62" rx="6" fill="#334155" />
      <path d="M16 272 H464" stroke="#f8fafc" strokeWidth="4" strokeDasharray="34 22" />
      <path
        d="M112 232 V200 Q112 186 128 183 L164 177 L196 143 Q204 135 216 135 H284 Q296 135 304 143 L336 177 L362 182 Q378 186 378 202 V232 Z"
        fill="#065f46"
      />
      <path d="M181 176 L205 151 Q209 147 215 147 H240 V176 Z" fill="#d1fae5" />
      <path d="M250 147 H281 Q288 147 293 152 L317 176 H250 Z" fill="#d1fae5" />
      <path d="M256 190 H274" stroke="#a7f3d0" strokeWidth="4" strokeLinecap="round" />
      <rect x="364" y="196" width="14" height="11" rx="4" fill="#fcd34d" />
      <rect x="112" y="196" width="9" height="11" rx="3" fill="#f87171" />
      {[172, 318].map((x) => (
        <g key={x}>
          <circle cx={x} cy="232" r="25" fill="#0f172a" />
          <circle cx={x} cy="232" r="11" fill="#cbd5e1" />
        </g>
      ))}
    </svg>
  );
}

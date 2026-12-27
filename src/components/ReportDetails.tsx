import {
  CHOICES,
  FIELDS,
  isVisible,
  type ChoiceName,
  type FieldName,
  type FormValues,
} from "../form/fields";

const date = new Intl.DateTimeFormat("de-DE", { dateStyle: "long" });

/** Heading and input values, shown only in the printed report. */
export function ReportHeader({ values }: { values: FormValues }) {
  const choices = (Object.keys(CHOICES) as ChoiceName[])
    .filter((name) => isVisible(name, values))
    .map((name) => {
      const options: Record<string, string> = CHOICES[name].options;
      return [CHOICES[name].label, options[values[name]] ?? ""] as const;
    });
  const fields = (Object.keys(FIELDS) as FieldName[])
    .filter((name) => isVisible(name, values))
    .map((name) => [FIELDS[name].label, `${values[name]} ${FIELDS[name].unit}`] as const);

  return (
    <div className="hidden print:block">
      <p className="text-xl font-bold text-emerald-800">TaxDrive</p>
      <h1 className="mt-1 text-2xl font-bold">Ergebnisbericht zur Dienstwagenbesteuerung</h1>
      <p className="mt-1 text-sm">Erstellt am {date.format(new Date())}</p>
      <h2 className="mt-5 text-lg font-semibold">Ihre Angaben</h2>
      <dl className="mt-2 columns-2 gap-8 text-sm">
        {[...choices, ...fields].map(([label, value]) => (
          <div
            key={label}
            className="flex break-inside-avoid justify-between gap-3 border-b border-slate-200 py-1"
          >
            <dt>{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Legal basis and limits, shown only in the printed report. */
export function ReportNotes() {
  return (
    <div className="hidden break-inside-avoid text-sm print:block">
      <h2 className="text-lg font-semibold">Rechtsgrundlagen und Grenzen</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li>§ 8 Abs. 2 Satz 2 bis 4 EStG in Verbindung mit § 6 Abs. 1 Nr. 4 EStG</li>
        <li>R 8.1 Abs. 9 LStR, BMF-Schreiben vom 03.03.2022 und vom 05.11.2021</li>
        <li>
          Die Fahrtenbuchmethode setzt ein ordnungsgemäßes Fahrtenbuch und Belege für alle
          Fahrzeugkosten voraus.
        </li>
        <li>
          Nicht berücksichtigt sind Zuzahlungen, Familienheimfahrten, die Einzelbewertung des
          Arbeitswegs, Sozialabgaben und Umsatzsteuer.
        </li>
        <li>Die Ergebnisse sind Schätzungen und ersetzen keine Steuerberatung.</li>
      </ul>
    </div>
  );
}

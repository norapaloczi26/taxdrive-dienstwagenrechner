import {
  CHOICES,
  FIELDS,
  isVisible,
  type ChoiceName,
  type FieldName,
  type FormErrors,
  type FormValues,
} from "../form/fields";

const SECTIONS: { title: string; items: (FieldName | ChoiceName)[]; hint?: string }[] = [
  {
    title: "Fahrzeug",
    items: [
      "vehicleType",
      "provisionPeriod",
      "grossListPrice",
      "financing",
      "acquisitionPrice",
      "leasingCosts",
    ],
    hint: "Begünstigt sind Plug-in-Hybride mit höchstens 50 g CO₂/km oder mindestens 80 km elektrischer Reichweite. Andere Hybride bitte als Verbrenner berechnen.",
  },
  {
    title: "Laufende Kosten",
    items: ["energy", "insurance", "vehicleTax", "maintenance"],
  },
  {
    title: "Nutzung und Steuer",
    items: [
      "totalKilometers",
      "privateKilometers",
      "commuteDistance",
      "commuteDays",
      "marginalTaxRate",
    ],
  },
  {
    title: "Aufwand für das Fahrtenbuch",
    items: ["minutesPerWeek", "hourlyValue", "softwarePerMonth"],
  },
];

const CONTROL = "mt-1 w-full rounded border border-slate-400 bg-white px-3 py-2";

type Change = (name: FieldName | ChoiceName, value: string) => void;

interface Props {
  values: FormValues;
  errors: FormErrors;
  onChange: Change;
}

function isChoice(name: FieldName | ChoiceName): name is ChoiceName {
  return name in CHOICES;
}

export function InputForm({ values, errors, onChange }: Props) {
  return (
    <form className="space-y-6" onSubmit={(event) => event.preventDefault()}>
      {SECTIONS.map(({ title, items, hint }) => (
        <fieldset key={title} className="rounded-lg border border-slate-200 bg-white p-4">
          <legend className="px-1 font-semibold text-emerald-800">{title}</legend>
          <div className="space-y-3">
            {items
              .filter((name) => isVisible(name, values))
              .map((name) =>
                isChoice(name) ? (
                  <Choice key={name} name={name} value={values[name]} onChange={onChange} />
                ) : (
                  <Field
                    key={name}
                    name={name}
                    value={values[name]}
                    error={errors[name]}
                    onChange={onChange}
                  />
                ),
              )}
          </div>
          {hint && <p className="mt-3 text-xs text-slate-600">{hint}</p>}
        </fieldset>
      ))}
    </form>
  );
}

function Choice({ name, value, onChange }: { name: ChoiceName; value: string; onChange: Change }) {
  const { label, options } = CHOICES[name];
  return (
    <div>
      <label htmlFor={name} className="block text-sm">
        {label}
      </label>
      <select
        id={name}
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
        className={CONTROL}
      >
        {Object.entries(options).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}

interface FieldProps {
  name: FieldName;
  value: string;
  error: string | undefined;
  onChange: Change;
}

function Field({ name, value, error, onChange }: FieldProps) {
  const { label, unit } = FIELDS[name];
  const errorId = `${name}-error`;
  return (
    <div>
      <label htmlFor={name} className="block text-sm">
        {label} <span className="text-slate-500">({unit})</span>
      </label>
      <input
        id={name}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
        aria-invalid={error !== undefined}
        aria-describedby={error ? errorId : undefined}
        className={`${CONTROL} text-right tabular-nums aria-invalid:border-red-600`}
      />
      {error && (
        <p id={errorId} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

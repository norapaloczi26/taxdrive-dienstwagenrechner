import { FIELDS, type FieldName, type FormErrors, type FormValues } from "../form/fields";

const SECTIONS: { title: string; fields: FieldName[] }[] = [
  {
    title: "Fahrzeug und Kosten",
    fields: ["grossListPrice", "depreciation", "insurance", "vehicleTax", "fuel", "maintenance"],
  },
  {
    title: "Nutzung und Steuer",
    fields: ["totalKilometers", "privateKilometers", "marginalTaxRate"],
  },
  {
    title: "Aufwand für das Fahrtenbuch",
    fields: ["minutesPerWeek", "hourlyValue", "softwarePerMonth"],
  },
];

interface Props {
  values: FormValues;
  errors: FormErrors;
  onChange: (name: FieldName, value: string) => void;
}

export function InputForm({ values, errors, onChange }: Props) {
  return (
    <form className="space-y-6" onSubmit={(event) => event.preventDefault()}>
      {SECTIONS.map(({ title, fields }) => (
        <fieldset key={title} className="rounded-lg border border-slate-200 bg-white p-4">
          <legend className="px-1 font-semibold text-emerald-800">{title}</legend>
          <div className="space-y-3">
            {fields.map((name) => (
              <Field
                key={name}
                name={name}
                value={values[name]}
                error={errors[name]}
                onChange={onChange}
              />
            ))}
          </div>
        </fieldset>
      ))}
    </form>
  );
}

interface FieldProps {
  name: FieldName;
  value: string;
  error: string | undefined;
  onChange: Props["onChange"];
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
        className="mt-1 w-full rounded border border-slate-400 px-3 py-2 text-right tabular-nums aria-invalid:border-red-600"
      />
      {error && (
        <p id={errorId} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

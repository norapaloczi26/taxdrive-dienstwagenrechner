import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { analyseSensitivity, type Case, type Crossing, type Factor } from "../domain/sensitivity";
import type { TaxRules } from "../domain/taxRules";
import { decimal, euro, percent } from "../format";

const FACTORS: Record<Factor, { label: string; format: (x: number) => string }> = {
  privateShare: { label: "Privatanteil", format: (x) => percent.format(x) },
  vehicleCosts: { label: "Fahrzeugkosten pro Jahr", format: (x) => euro.format(x) },
  minutesPerWeek: { label: "Zeitaufwand pro Woche", format: (x) => `${decimal.format(x)} Min.` },
};

// Colour pair checked for colour vision deficiencies and contrast on white.
const SERIES = [
  { key: "flatRate", label: "1-%-Regelung", color: "#2563EB" },
  { key: "logbook", label: "Fahrtenbuch", color: "#C2570C" },
] as const;

const INK = "#475569";
// The white outline keeps labels readable where they cross another line.
const LINE_LABEL = {
  fill: "#1e293b",
  fontSize: 12,
  stroke: "#fff",
  strokeWidth: 5,
  style: { paintOrder: "stroke" },
} as const;

function describeCrossing({ x, cheaperBelow }: Crossing, format: (x: number) => string): string {
  const [below, above] =
    cheaperBelow === "logbook"
      ? ["das Fahrtenbuch", "die 1-%-Regelung"]
      : ["die 1-%-Regelung", "das Fahrtenbuch"];
  return `Break-even bei ${format(x)}: Darunter ist ${below} günstiger, darüber ${above}.`;
}

interface Props {
  base: Case;
  rules: TaxRules;
}

export function SensitivityChart({ base, rules }: Props) {
  const [factor, setFactor] = useState<Factor>("privateShare");
  const { points, current, crossings } = analyseSensitivity(base, factor, rules);
  const { label, format } = FACTORS[factor];
  const end = points[points.length - 1]!.x;
  const step = Math.max(1, Math.floor(points.length / 10));

  // Labels sit on the side of the line that has more room.
  const side = (x: number) => (x > end / 2 ? "Right" : "Left");

  return (
    <section aria-labelledby="sensitivity-title" className="break-inside-avoid">
      <h2 id="sensitivity-title" className="text-xl font-semibold">
        Sensitivitätsanalyse
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Steuer und Dokumentationskosten pro Jahr, wenn sich nur ein Faktor ändert. Der
        Privatanteil enthält den Arbeitsweg nicht.
      </p>

      <div className="mt-3 flex flex-wrap gap-2 print:hidden" role="group" aria-label="Faktor auswählen">
        {(Object.keys(FACTORS) as Factor[]).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === factor}
            onClick={() => setFactor(name)}
            className="rounded border border-emerald-800 px-3 py-1.5 text-sm text-emerald-800 aria-pressed:bg-emerald-800 aria-pressed:text-white"
          >
            {FACTORS[name].label}
          </button>
        ))}
      </div>

      <div className="mt-3 rounded-lg border border-slate-200 bg-white p-4">
        <ul className="flex flex-wrap gap-4 text-sm">
          {SERIES.map((series) => (
            <li key={series.key} className="flex items-center gap-2">
              <span className="h-0.5 w-5" style={{ backgroundColor: series.color }} />
              {series.label}
            </li>
          ))}
        </ul>
        <div className="mt-2 h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={points} margin={{ top: 8, right: 24, bottom: 20, left: 8 }}>
              <CartesianGrid stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="x"
                type="number"
                domain={[0, end]}
                tickFormatter={format}
                tick={{ fill: INK, fontSize: 12 }}
                stroke="#cbd5e1"
                label={{ value: label, position: "insideBottom", offset: -12, fill: INK, fontSize: 13 }}
              />
              <YAxis
                width={64}
                tickFormatter={(value: number) => euro.format(value)}
                tick={{ fill: INK, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                isAnimationActive={false}
                labelFormatter={(x) => `${label}: ${format(Number(x))}`}
                formatter={(value) => euro.format(Number(value))}
              />
              {crossings.map(({ x }, index) => (
                <ReferenceLine
                  key={x}
                  x={x}
                  stroke={INK}
                  strokeWidth={1.5}
                  strokeDasharray="6 4"
                  label={{
                    value: `Break-even: ${format(x)}`,
                    position: `insideTop${side(x)}`,
                    dy: index * 18,
                    ...LINE_LABEL,
                  }}
                />
              ))}
              <ReferenceLine
                x={current}
                stroke={INK}
                strokeWidth={1.5}
                label={{
                  value: `Ihr Fall: ${format(current)}`,
                  position: `insideBottom${side(current)}`,
                  ...LINE_LABEL,
                }}
              />
              {SERIES.map((series) => (
                <Line
                  key={series.key}
                  dataKey={series.key}
                  name={series.label}
                  stroke={series.color}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, stroke: "#fff", strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-sm">
          {crossings.length === 0
            ? "Im betrachteten Bereich gibt es keinen Break-even-Punkt."
            : crossings.map((crossing) => describeCrossing(crossing, format)).join(" ")}
        </p>
        <details className="mt-3 text-sm print:hidden">
          <summary className="cursor-pointer text-emerald-800">Werte als Tabelle</summary>
          <table className="mt-2 w-full text-right tabular-nums">
            <thead>
              <tr className="border-b border-slate-300">
                <th scope="col" className="p-1 text-left">{label}</th>
                {SERIES.map((series) => (
                  <th key={series.key} scope="col" className="p-1">{series.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {points
                .filter((_, index) => index % step === 0 || index === points.length - 1)
                .map((point) => (
                  <tr key={point.x} className="border-b border-slate-100">
                    <th scope="row" className="p-1 text-left font-normal">{format(point.x)}</th>
                    {SERIES.map((series) => (
                      <td key={series.key} className="p-1">{euro.format(point[series.key])}</td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </details>
      </div>
    </section>
  );
}

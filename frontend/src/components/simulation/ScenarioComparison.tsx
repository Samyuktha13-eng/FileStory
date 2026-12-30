import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { GitCompareArrows } from "lucide-react";
import type {
  ScenarioAdjustment,
  ScenarioCompareResponse,
  ScenarioName,
} from "../../types/simulation";
import { formatInrLakh, formatPercent } from "../../utils/formatCurrency";

interface ScenarioComparisonProps {
  assumptions: ScenarioAdjustment[];
  result: ScenarioCompareResponse | null;
  isRunning: boolean;
  disabled?: boolean;
  scenarioValid: boolean;
  onChange: (name: ScenarioName, field: keyof ScenarioAdjustment, value: number) => void;
  onCompare: () => void;
}

const scenarioColors: Record<ScenarioName, string> = {
  conservative: "#df8c63",
  moderate: "#637bf7",
  optimistic: "#40a884",
};

const scenarioLabels: Record<ScenarioName, string> = {
  conservative: "Conservative",
  moderate: "Moderate",
  optimistic: "Optimistic",
};

const adjustmentFields: Array<{
  key: "revenue_growth_adjustment_pct" | "expense_change_pct";
  label: string;
  description: string;
  min: number;
  max: number;
  step: number;
}> = [
  {
    key: "revenue_growth_adjustment_pct",
    label: "Revenue growth adjustment",
    description: "Percentage points added to the selected baseline growth.",
    min: -90,
    max: 200,
    step: 0.5,
  },
  {
    key: "expense_change_pct",
    label: "Expense change",
    description: "Relative change applied to estimated expenses.",
    min: -90,
    max: 300,
    step: 0.5,
  },
];

export default function ScenarioComparison({
  assumptions,
  result,
  isRunning,
  disabled = false,
  scenarioValid,
  onChange,
  onCompare,
}: ScenarioComparisonProps) {
  const chartData =
    result?.scenarios[0]?.result.projections.map((period, index) => {
      const row: Record<string, string | number | null> = {
        financial_year: period.financial_year,
      };
      for (const scenario of result.scenarios) {
        row[scenario.name] =
          scenario.result.projections[index]?.revenue_inr_lakh ?? null;
      }
      return row;
    }) ?? [];

  return (
    <section className="panel p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--purple)_14%,transparent)] text-[var(--purple)]">
            <GitCompareArrows size={17} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[var(--text)]">Compare scenarios</h2>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-[var(--muted)]">
              Edit the scenario deltas; these are assumptions, not forecasts or
              guarantees. Each scenario uses the same selected industry inputs.
            </p>
          </div>
        </div>
        <button
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isRunning || disabled || !scenarioValid}
          onClick={onCompare}
          type="button"
        >
          {isRunning ? "Comparing…" : "Compare scenarios"}
        </button>
      </div>
      {!scenarioValid && (
        <p className="mt-3 text-[11px] font-medium text-[var(--negative)]" role="alert">
          Keep revenue growth adjustments between −90% and 200%, and expense
          changes between −90% and 300%.
        </p>
      )}

      <div className="mt-5 grid gap-3 lg:grid-cols-3">
        {assumptions.map((scenario) => (
          <div
            className="rounded-xl border border-[var(--line)] bg-[var(--surface-raised)] p-4"
            key={scenario.name}
          >
            <h3 className="text-xs font-bold text-[var(--text)]">
              {scenarioLabels[scenario.name]}
            </h3>
            <div className="mt-3 space-y-3">
              {adjustmentFields.map((field) => (
                <label className="block" key={field.key}>
                  <span className="text-[10px] font-semibold text-[var(--muted)]">
                    {field.label}
                  </span>
                  <input
                    className="input-control mt-1 w-full px-3 text-xs font-semibold"
                    disabled={isRunning}
                    max={field.max}
                    min={field.min}
                    onChange={(event) =>
                      onChange(
                        scenario.name,
                        field.key,
                        Number(event.currentTarget.value),
                      )
                    }
                    step={field.step}
                    type="number"
                    value={scenario[field.key]}
                  />
                  <span className="mt-1 block text-[9px] leading-relaxed text-[var(--muted)]">
                    {field.description}
                  </span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      {result && (
        <div className="mt-6 space-y-5">
          <div>
            <h3 className="text-xs font-bold text-[var(--text)]">
              Hypothetical revenue comparison · INR lakh
            </h3>
            <div className="mt-3 h-[260px] w-full">
              <ResponsiveContainer height="100%" minWidth={0} width="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 14, left: -13, bottom: 0 }}>
                  <CartesianGrid
                    stroke="var(--line)"
                    strokeDasharray="3 5"
                    vertical={false}
                  />
                  <XAxis
                    axisLine={false}
                    dataKey="financial_year"
                    tick={{ fill: "var(--muted)", fontSize: 9 }}
                    tickLine={false}
                    tickMargin={9}
                  />
                  <YAxis
                    axisLine={false}
                    tick={{ fill: "var(--muted)", fontSize: 9 }}
                    tickFormatter={(value: number) =>
                      new Intl.NumberFormat("en-IN", { notation: "compact" }).format(value)
                    }
                    tickLine={false}
                    width={48}
                  />
                  <Tooltip
                    formatter={(value) => [
                      formatInrLakh(typeof value === "number" ? value : null),
                      "Projected revenue",
                    ]}
                    labelFormatter={(label) => `FY ${label}`}
                    contentStyle={{
                      background: "var(--surface)",
                      border: "1px solid var(--line)",
                      borderRadius: 12,
                      boxShadow: "var(--shadow)",
                      color: "var(--text)",
                      fontSize: 12,
                    }}
                  />
                  <Legend
                    formatter={(value) => (
                      <span className="text-[10px] text-[var(--muted)]">
                        {scenarioLabels[value as ScenarioName] ?? value}
                      </span>
                    )}
                  />
                  {result.scenarios.map((scenario) => (
                    <Line
                      dataKey={scenario.name}
                      dot={{ r: 2.5 }}
                      key={scenario.name}
                      name={scenario.name}
                      stroke={scenarioColors[scenario.name]}
                      strokeWidth={2.5}
                      type="monotone"
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[var(--line)]">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead>
                <tr className="bg-[var(--surface-raised)] text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                  <th className="px-4 py-3">Scenario</th>
                  <th className="px-4 py-3">Revenue growth delta</th>
                  <th className="px-4 py-3">Expense change</th>
                  <th className="px-4 py-3">Final projected revenue</th>
                  <th className="px-4 py-3">Final projected profit</th>
                  <th className="px-4 py-3">Profit margin</th>
                </tr>
              </thead>
              <tbody>
                {result.scenarios.map((scenario) => {
                  const finalPeriod =
                    scenario.result.projections[
                      scenario.result.projections.length - 1
                    ];
                  return (
                    <tr
                      className="border-t border-[var(--line)]"
                      key={scenario.name}
                    >
                      <th className="px-4 py-3 font-semibold text-[var(--text)]">
                        <span
                          className="mr-2 inline-block h-2 w-2 rounded-full"
                          style={{ background: scenarioColors[scenario.name] }}
                        />
                        {scenario.label}
                      </th>
                      <td className="px-4 py-3 text-[var(--muted)]">
                        {formatPercent(scenario.revenue_growth_adjustment_pct)}
                      </td>
                      <td className="px-4 py-3 text-[var(--muted)]">
                        {formatPercent(scenario.expense_change_pct)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[var(--text)]">
                        {finalPeriod ? formatInrLakh(finalPeriod.revenue_inr_lakh) : "—"}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[var(--text)]">
                        {finalPeriod
                          ? formatInrLakh(finalPeriod.estimated_profit_inr_lakh)
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-[var(--muted)]">
                        {finalPeriod ? formatPercent(finalPeriod.profit_margin_pct) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[10px] leading-relaxed text-[var(--muted)]">
            All values in this comparison are hypothetical projections. The
            reported historical series remains separate from these scenarios.
          </p>
        </div>
      )}
    </section>
  );
}

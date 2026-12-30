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
import type { SimulationResponse } from "../../types/simulation";
import { formatInrLakh } from "../../utils/formatCurrency";

interface SimulationChartsProps {
  result: SimulationResponse;
}

const chartStyle = {
  background: "var(--surface)",
  border: "1px solid var(--line)",
  borderRadius: 12,
  boxShadow: "var(--shadow)",
  color: "var(--text)",
  fontSize: 12,
};

function ChartCard({
  title,
  subtitle,
  data,
  actualKey,
  projectedKey,
}: {
  title: string;
  subtitle: string;
  data: Array<Record<string, string | number | null>>;
  actualKey: string;
  projectedKey: string;
}) {
  return (
    <section className="panel min-w-0 p-4 sm:p-5">
      <div className="mb-3">
        <h3 className="text-sm font-bold text-[var(--text)]">{title}</h3>
        <p className="mt-1 text-[11px] text-[var(--muted)]">{subtitle} · INR lakh</p>
      </div>
      <div className="h-[250px] w-full">
        <ResponsiveContainer height="100%" minWidth={0} width="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: -13, bottom: 0 }}>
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
              interval="preserveStartEnd"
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
              formatter={(value, name) => [
                formatInrLakh(typeof value === "number" ? value : null),
                name === actualKey ? "Actual" : "Hypothetical",
              ]}
              labelFormatter={(label) => `FY ${label}`}
              contentStyle={chartStyle}
            />
            <Legend
              formatter={(value) => (
                <span className="text-[10px] text-[var(--muted)]">
                  {value === actualKey ? "Reported actual" : "Hypothetical projection"}
                </span>
              )}
            />
            <Line
              connectNulls={false}
              dataKey={actualKey}
              dot={{ r: 2.5 }}
              name={actualKey}
              stroke="#637bf7"
              strokeWidth={2.5}
              type="monotone"
            />
            <Line
              connectNulls={false}
              dataKey={projectedKey}
              dot={{ r: 3 }}
              name={projectedKey}
              stroke="#a26de0"
              strokeDasharray="6 4"
              strokeWidth={2.5}
              type="monotone"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default function SimulationCharts({ result }: SimulationChartsProps) {
  const revenueData = [
    ...result.historical.map((year) => ({
      financial_year: year.financial_year,
      actual: year.data_type === "actual" ? year.revenue_inr_lakh : null,
      projected: null,
    })),
    ...result.projections.map((year) => ({
      financial_year: year.financial_year,
      actual: null,
      projected: year.revenue_inr_lakh,
    })),
  ];
  const profitData = [
    ...result.historical.map((year) => ({
      financial_year: year.financial_year,
      actual: year.data_type === "actual" ? year.profit_inr_lakh : null,
      projected: null,
    })),
    ...result.projections.map((year) => ({
      financial_year: year.financial_year,
      actual: null,
      projected: year.estimated_profit_inr_lakh,
    })),
  ];

  return (
    <section aria-label="Actual and hypothetical financial charts" className="grid gap-4 xl:grid-cols-2">
      <ChartCard
        actualKey="actual"
        data={revenueData}
        projectedKey="projected"
        subtitle="Reported history and simulated outlook"
        title="Revenue path"
      />
      <ChartCard
        actualKey="actual"
        data={profitData}
        projectedKey="projected"
        subtitle="Reported profit and estimated profit"
        title="Profit path"
      />
    </section>
  );
}

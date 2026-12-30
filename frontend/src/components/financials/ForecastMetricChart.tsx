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
import { useReducedMotion } from "framer-motion";
import type { ForecastYearComparison } from "../../types/forecast";
import { formatInrLakh } from "../../utils/formatCurrency";

interface ForecastMetricChartProps {
  comparisons: ForecastYearComparison[];
  metric: "revenue" | "profit";
}

export default function ForecastMetricChart({
  comparisons,
  metric,
}: ForecastMetricChartProps) {
  const reduceMotion = useReducedMotion();
  const isRevenue = metric === "revenue";
  const actualKey = isRevenue
    ? "actual_revenue_inr_lakh"
    : "actual_profit_inr_lakh";
  const predictedKey = isRevenue
    ? "predicted_revenue_inr_lakh"
    : "predicted_profit_inr_lakh";
  const title = isRevenue ? "Revenue" : "Profit / loss";
  const predictedLabel = isRevenue ? "Predicted revenue" : "Predicted profit";

  return (
    <section
      aria-label={`Actual versus predicted ${title.toLowerCase()} chart`}
      className="panel min-w-0 p-4 sm:p-5"
    >
      <div className="mb-4">
        <h2 className="text-sm font-bold text-[var(--text)] sm:text-base">
          Actual vs predicted {title.toLowerCase()}
        </h2>
        <p className="mt-1 text-[11px] text-[var(--muted)]">
          INR lakh · actuals from filings, forecast from the selected saved run
        </p>
      </div>
      <div className="h-[250px] w-full sm:h-[300px]">
        <ResponsiveContainer height="100%" minWidth={0} width="100%">
          <LineChart
            data={comparisons}
            margin={{ top: 8, right: 8, left: -13, bottom: 0 }}
          >
            <CartesianGrid
              stroke="var(--line)"
              strokeDasharray="3 5"
              vertical={false}
            />
            <XAxis
              axisLine={false}
              dataKey="financial_year"
              interval="preserveStartEnd"
              tick={{ fill: "var(--muted)", fontSize: 10 }}
              tickLine={false}
              tickMargin={10}
            />
            <YAxis
              axisLine={false}
              tick={{ fill: "var(--muted)", fontSize: 10 }}
              tickFormatter={(value: number) =>
                new Intl.NumberFormat("en-IN", { notation: "compact" }).format(
                  value,
                )
              }
              tickLine={false}
              width={49}
            />
            <Tooltip
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--line)",
                borderRadius: 12,
                boxShadow: "var(--shadow)",
                color: "var(--text)",
                fontSize: 12,
              }}
              formatter={(value, name) => [
                formatInrLakh(typeof value === "number" ? value : null),
                name,
              ]}
              labelFormatter={(label) => `FY ${label}`}
              labelStyle={{
                color: "var(--muted)",
                fontWeight: 700,
                marginBottom: 5,
              }}
            />
            <Legend
              iconType="circle"
              wrapperStyle={{
                color: "var(--muted)",
                fontSize: 10,
                paddingTop: 8,
              }}
            />
            <Line
              activeDot={{ r: 5 }}
              connectNulls={false}
              dataKey={actualKey}
              dot={{ r: 3 }}
              isAnimationActive={!reduceMotion}
              name="Actual · filings"
              stroke="var(--accent)"
              strokeWidth={2.5}
              type="monotone"
            />
            <Line
              activeDot={{ r: 5 }}
              connectNulls={false}
              dataKey={predictedKey}
              dot={{ r: 3 }}
              isAnimationActive={!reduceMotion}
              name={predictedLabel}
              stroke="var(--purple)"
              strokeDasharray="6 4"
              strokeWidth={2.5}
              type="monotone"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-1 text-[10px] text-[var(--muted)]">
        Missing values remain blank; the dashed line represents baseline
        predictions, not What-If scenarios.
      </p>
    </section>
  );
}

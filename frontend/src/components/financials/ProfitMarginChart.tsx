import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useReducedMotion } from "framer-motion";
import type { FinancialPeriod } from "../../types/financial";
import { formatPercent } from "../../utils/formatCurrency";

export default function ProfitMarginChart({ periods }: { periods: FinancialPeriod[] }) {
  const reduceMotion = useReducedMotion();
  return (
    <section className="panel min-w-0 p-4 sm:p-5" aria-label="Profit margin chart">
      <div className="mb-4">
        <h2 className="text-sm font-bold text-[var(--text)] sm:text-base">Profit margin trend</h2>
        <p className="mt-1 text-[11px] text-[var(--muted)]">Reported profit as a share of revenue</p>
      </div>
      <div className="h-[230px] w-full sm:h-[260px]">
        <ResponsiveContainer height="100%" minWidth={0} width="100%">
          <LineChart data={periods} margin={{ top: 9, right: 8, left: -13, bottom: 0 }}>
            <CartesianGrid stroke="var(--line)" strokeDasharray="3 5" vertical={false} />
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
              tickFormatter={(value: number) => `${value}%`}
              tickLine={false}
              width={47}
            />
            <Tooltip
              formatter={(value) => [formatPercent(typeof value === "number" ? value : null), "Margin"]}
              labelFormatter={(label) => `FY ${label}`}
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--line)",
                borderRadius: 12,
                boxShadow: "var(--shadow)",
                color: "var(--text)",
                fontSize: 12,
              }}
              labelStyle={{ color: "var(--muted)", fontWeight: 700, marginBottom: 5 }}
            />
            <Line
              connectNulls={false}
              dataKey="profit_margin_pct"
              dot={{ fill: "#8561e8", r: 3, strokeWidth: 0 }}
              isAnimationActive={!reduceMotion}
              name="Profit margin"
              stroke="#8561e8"
              strokeWidth={2.5}
              type="monotone"
              activeDot={{ r: 5, strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-1 text-[10px] text-[var(--muted)]">
        The missing financial year is not interpolated.
      </p>
    </section>
  );
}

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useReducedMotion } from "framer-motion";
import type { FinancialPeriod } from "../../types/financial";
import { formatInrLakh } from "../../utils/formatCurrency";

interface RevenueChartProps {
  periods: FinancialPeriod[];
  compact?: boolean;
}

export default function RevenueChart({ periods, compact = false }: RevenueChartProps) {
  const reduceMotion = useReducedMotion();
  return (
    <section className="panel min-w-0 p-4 sm:p-5" aria-label="Revenue chart">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-[var(--text)] sm:text-base">Revenue trend</h2>
          <p className="mt-1 text-[11px] text-[var(--muted)]">Reported revenue · INR lakh</p>
        </div>
        <span className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--accent-strong)]">
          {periods.filter((period) => !period.is_missing).length} reported years
        </span>
      </div>
      <div className={compact ? "h-[210px] w-full" : "h-[270px] w-full sm:h-[310px]"}>
        <ResponsiveContainer height="100%" minWidth={0} width="100%">
          <BarChart data={periods} margin={{ top: 8, right: 6, left: -13, bottom: 0 }}>
            <CartesianGrid stroke="var(--line)" strokeDasharray="3 5" vertical={false} />
            <XAxis
              axisLine={false}
              dataKey="financial_year"
              tick={{ fill: "var(--muted)", fontSize: 10 }}
              tickLine={false}
              tickMargin={10}
              interval="preserveStartEnd"
            />
            <YAxis
              axisLine={false}
              tick={{ fill: "var(--muted)", fontSize: 10 }}
              tickFormatter={(value: number) => new Intl.NumberFormat("en-IN", { notation: "compact" }).format(value)}
              tickLine={false}
              width={49}
            />
            <Tooltip
              cursor={{ fill: "var(--surface-tinted)", opacity: 0.6 }}
              formatter={(value) => [formatInrLakh(typeof value === "number" ? value : null), "Revenue"]}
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
            <Bar
              dataKey="revenue_inr_lakh"
              fill="url(#revenueGradient)"
              isAnimationActive={!reduceMotion}
              radius={[5, 5, 0, 0]}
              maxBarSize={42}
              name="Revenue"
            />
            <defs>
              <linearGradient id="revenueGradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#637bf7" />
                <stop offset="100%" stopColor="#91a0ff" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-1 text-[10px] text-[var(--muted)]">
        Missing financial years are left blank and are not plotted as zero.
      </p>
    </section>
  );
}

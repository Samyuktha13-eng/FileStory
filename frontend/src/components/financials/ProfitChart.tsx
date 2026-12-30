import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useReducedMotion } from "framer-motion";
import type { FinancialPeriod } from "../../types/financial";
import { formatInrLakh } from "../../utils/formatCurrency";

interface ProfitChartProps {
  periods: FinancialPeriod[];
  compact?: boolean;
}

export default function ProfitChart({ periods, compact = false }: ProfitChartProps) {
  const reduceMotion = useReducedMotion();
  return (
    <section className="panel min-w-0 p-4 sm:p-5" aria-label="Profit and loss chart">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-[var(--text)] sm:text-base">Profit & loss</h2>
          <p className="mt-1 text-[11px] text-[var(--muted)]">Reported profit · INR lakh</p>
        </div>
        <div className="flex gap-2 text-[10px] font-medium text-[var(--muted)]">
          <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-[var(--positive)]" />Profit</span>
          <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-[var(--negative)]" />Loss</span>
        </div>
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
            <ReferenceLine stroke="var(--muted)" strokeDasharray="3 3" y={0} />
            <Tooltip
              cursor={{ fill: "var(--surface-tinted)", opacity: 0.6 }}
              formatter={(value) => [formatInrLakh(typeof value === "number" ? value : null), "Profit / loss"]}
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
              dataKey="profit_inr_lakh"
              isAnimationActive={!reduceMotion}
              maxBarSize={42}
              name="Profit / loss"
              radius={[5, 5, 0, 0]}
            >
              {periods.map((period) => (
                <Cell
                  key={period.financial_year}
                  fill={
                    period.profit_inr_lakh !== null && period.profit_inr_lakh < 0
                      ? "var(--negative)"
                      : "var(--positive)"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-1 text-[10px] text-[var(--muted)]">
        Missing financial years are left blank; losses extend below the zero line.
      </p>
    </section>
  );
}

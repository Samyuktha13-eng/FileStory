import { ArrowDownRight, ArrowUpRight, CircleDollarSign, Gauge, TrendingUp, type LucideIcon } from "lucide-react";
import type { FinancialPeriod } from "../../types/financial";
import { formatInrLakh, formatPercent } from "../../utils/formatCurrency";

interface FinancialMetricsProps {
  periods: FinancialPeriod[];
}

export default function FinancialMetrics({ periods }: FinancialMetricsProps) {
  const reported = periods.filter((period) => !period.is_missing);
  const highRevenue = reported.reduce<FinancialPeriod | null>(
    (highest, period) =>
      period.revenue_inr_lakh !== null &&
      (highest?.revenue_inr_lakh === null ||
        highest?.revenue_inr_lakh === undefined ||
        period.revenue_inr_lakh > highest.revenue_inr_lakh)
        ? period
        : highest,
    null,
  );
  const positiveYears = periods.filter((period) => period.profit_inr_lakh !== null && period.profit_inr_lakh > 0);
  const lossYears = periods.filter((period) => period.profit_inr_lakh !== null && period.profit_inr_lakh < 0);
  const latestGrowth = [...periods].reverse().find((period) => period.revenue_growth_pct !== null);

  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Insight
        icon={CircleDollarSign}
        label="Highest reported revenue"
        value={highRevenue ? formatInrLakh(highRevenue.revenue_inr_lakh) : "—"}
        detail={highRevenue ? `FY ${highRevenue.financial_year}` : "No available records"}
        tone="blue"
      />
      <Insight
        icon={Gauge}
        label="Profitable years"
        value={`${positiveYears.length} of ${reported.length}`}
        detail={lossYears.length ? `${lossYears.length} loss-making years` : "No loss-making years"}
        tone="green"
      />
      <Insight
        icon={latestGrowth && latestGrowth.revenue_growth_pct !== null && latestGrowth.revenue_growth_pct < 0 ? ArrowDownRight : ArrowUpRight}
        label="Latest year-on-year revenue"
        value={formatPercent(latestGrowth?.revenue_growth_pct)}
        detail={latestGrowth ? `FY ${latestGrowth.financial_year}` : "Not calculable"}
        tone={latestGrowth?.revenue_growth_pct !== null && latestGrowth?.revenue_growth_pct !== undefined && latestGrowth.revenue_growth_pct < 0 ? "amber" : "purple"}
      />
      <Insight
        icon={TrendingUp}
        label="Financial years on record"
        value={`${reported.length}`}
        detail={`${periods.filter((period) => period.is_missing).length} missing year shown separately`}
        tone="purple"
      />
    </section>
  );
}

function Insight({
  icon: Icon,
  label,
  value,
  detail,
  tone,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail: string;
  tone: "blue" | "green" | "amber" | "purple";
}) {
  const iconColor = {
    blue: "text-[var(--accent)] bg-[var(--accent-soft)]",
    green: "text-[var(--positive)] bg-[var(--positive-soft)]",
    amber: "text-[var(--warning)] bg-[var(--warning-soft)]",
    purple: "text-[var(--purple)] bg-[var(--surface-tinted)]",
  }[tone];
  return (
    <article className="panel flex items-start gap-3 p-4">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconColor}`}>
        <Icon size={17} />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">{label}</p>
        <p className="mt-2 truncate text-lg font-bold tracking-tight text-[var(--text)]">{value}</p>
        <p className="mt-1 truncate text-[10px] text-[var(--muted)]">{detail}</p>
      </div>
    </article>
  );
}

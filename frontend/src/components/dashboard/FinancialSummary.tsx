import { Banknote, ChartNoAxesCombined, Percent } from "lucide-react";
import type { FinancialPeriod } from "../../types/financial";
import StatCard from "./StatCard";

interface FinancialSummaryProps {
  latest: FinancialPeriod | null;
}

export default function FinancialSummary({ latest }: FinancialSummaryProps) {
  const periodLabel = latest ? `Latest filed · FY ${latest.financial_year}` : "No filed financials";
  return (
    <section aria-label="Latest available financial metrics" className="grid gap-3 sm:grid-cols-3">
      <StatCard
        label="Latest revenue"
        value={latest?.revenue_inr_lakh ?? null}
        icon={ChartNoAxesCombined}
        detail={periodLabel}
        prefix="₹"
        suffix=" L"
        decimals={2}
        tone="blue"
      />
      <StatCard
        label="Latest profit / loss"
        value={latest?.profit_inr_lakh ?? null}
        icon={Banknote}
        detail={periodLabel}
        prefix="₹"
        suffix=" L"
        decimals={2}
        tone={latest && latest.profit_inr_lakh !== null && latest.profit_inr_lakh < 0 ? "amber" : "green"}
      />
      <StatCard
        label="Latest profit margin"
        value={latest?.profit_margin_pct ?? null}
        icon={Percent}
        detail={periodLabel}
        suffix="%"
        decimals={2}
        tone="purple"
      />
    </section>
  );
}

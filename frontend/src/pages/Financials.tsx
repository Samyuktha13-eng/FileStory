import { useState } from "react";
import { BadgeAlert, ChartNoAxesCombined } from "lucide-react";
import FinancialComparison from "../components/financials/FinancialComparison";
import FinancialMetrics from "../components/financials/FinancialMetrics";
import ProfitChart from "../components/financials/ProfitChart";
import ProfitMarginChart from "../components/financials/ProfitMarginChart";
import RevenueChart from "../components/financials/RevenueChart";
import YearSelector from "../components/financials/YearSelector";
import { useCompanyData } from "../hooks/useCompanyData";
import { formatInrLakh, formatPercent } from "../utils/formatCurrency";

export default function Financials() {
  const { financials, anomalies } = useCompanyData();
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  if (!financials) return null;

  const selectedPeriod = selectedYear
    ? financials.periods.find((period) => period.financial_year === selectedYear) ?? null
    : null;

  return (
    <div className="space-y-6 sm:space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[var(--accent)]">Performance records</p>
          <h1 className="mt-1 text-[clamp(1.55rem,3vw,2rem)] font-bold tracking-[-0.055em] text-[var(--text)]">
            Financials
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Reported values are normalized to INR lakh. Missing periods remain missing.
          </p>
        </div>
        <span className="flex w-fit items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-[10px] font-semibold text-[var(--muted)]">
          <ChartNoAxesCombined className="text-[var(--accent)]" size={15} />
          Deterministic filing analysis
        </span>
      </div>

      <YearSelector
        onSelect={setSelectedYear}
        periods={financials.periods}
        selectedYear={selectedYear}
      />

      {selectedPeriod && (
        <section aria-live="polite" className={`panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between ${
          selectedPeriod.is_missing ? "border-[var(--warning)]/40 bg-[var(--warning-soft)]/50" : ""
        }`}>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
              Selected financial year
            </p>
            <h2 className="mt-1 text-base font-bold text-[var(--text)]">FY {selectedPeriod.financial_year}</h2>
          </div>
          {selectedPeriod.is_missing ? (
            <p className="text-sm font-medium text-[var(--warning)]">
              No accounts filing is available. Values are not treated as zero.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <SelectedMetric label="Revenue" value={formatInrLakh(selectedPeriod.revenue_inr_lakh)} />
              <SelectedMetric label="Profit / loss" value={formatInrLakh(selectedPeriod.profit_inr_lakh)} />
              <SelectedMetric label="Revenue growth" value={formatPercent(selectedPeriod.revenue_growth_pct)} />
              <SelectedMetric label="Profit margin" value={formatPercent(selectedPeriod.profit_margin_pct)} />
            </div>
          )}
        </section>
      )}

      <FinancialMetrics periods={financials.periods} />

      <section aria-label="Financial visualizations" className="grid gap-4 xl:grid-cols-2">
        <RevenueChart periods={financials.periods} />
        <ProfitChart periods={financials.periods} />
      </section>
      <ProfitMarginChart periods={financials.periods} />

      {financials.missing_financial_years.length > 0 && (
        <section className="flex gap-3 rounded-2xl border border-[var(--warning)]/25 bg-[var(--warning-soft)]/60 p-4" role="note">
          <BadgeAlert className="mt-0.5 shrink-0 text-[var(--warning)]" size={18} />
          <div>
            <h2 className="text-xs font-bold text-[var(--text)]">Missing financial years</h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              No accounts filing was provided for {financials.missing_financial_years.map((year) => `FY ${year}`).join(", ")}.
              These periods are shown as missing—not as zero—and are not interpolated in the charts.
            </p>
          </div>
        </section>
      )}

      <FinancialComparison periods={financials.periods} selectedYear={selectedYear} />
      {anomalies.some((anomaly) => anomaly.category === "revenue_movement" || anomaly.category === "profit_movement") && (
        <p className="text-[10px] leading-relaxed text-[var(--muted)]">
          Unusual movements are flagged for review only. Available filings do not establish their causes.
        </p>
      )}
    </div>
  );
}

function SelectedMetric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[9px] font-semibold uppercase tracking-wider text-[var(--muted)]">{label}</p>
      <p className="mt-1 text-xs font-bold text-[var(--text)]">{value}</p>
    </div>
  );
}

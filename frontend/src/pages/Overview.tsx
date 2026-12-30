import {
  ArrowRight,
  CalendarRange,
  Copy,
  Files,
  FileClock,
} from "lucide-react";
import { Link } from "react-router-dom";
import CompanyHeader from "../components/dashboard/CompanyHeader";
import CompanyOverview from "../components/dashboard/CompanyOverview";
import FinancialSummary from "../components/dashboard/FinancialSummary";
import RecentEvents from "../components/dashboard/RecentEvents";
import StatCard from "../components/dashboard/StatCard";
import AnomalyList from "../components/anomalies/AnomalyList";
import DataQualitySummary from "../components/anomalies/DataQualitySummary";
import ProfitChart from "../components/financials/ProfitChart";
import RevenueChart from "../components/financials/RevenueChart";
import { useCompanyData } from "../hooks/useCompanyData";
import { directorsFromFilings, latestReportedPeriod } from "../utils/calculations";

export default function Overview() {
  const { company, filings, financials, anomalies, timeline } = useCompanyData();
  if (!company || !financials) return null;

  const latest = latestReportedPeriod(financials.periods);
  const directors = directorsFromFilings(filings);
  const revenueDrop = anomalies.find((anomaly) => {
    if (anomaly.category !== "revenue_movement" || !anomaly.financial_year) return false;
    const period = financials.periods.find(
      (item) => item.financial_year === anomaly.financial_year,
    );
    return typeof period?.revenue_growth_pct === "number" && period.revenue_growth_pct < 0;
  });
  const dashboardAnomalies = [
    anomalies.find((anomaly) => anomaly.category === "duplicate_filing"),
    anomalies.find((anomaly) => anomaly.category === "missing_financial_year"),
    anomalies.find((anomaly) => anomaly.category === "chronology_inconsistency"),
    revenueDrop,
  ].filter((anomaly): anomaly is (typeof anomalies)[number] => anomaly !== undefined);

  return (
    <div className="space-y-6 sm:space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[var(--accent)]">
            Company intelligence
          </p>
          <h1 className="mt-1 text-[clamp(1.55rem,3vw,2rem)] font-bold tracking-[-0.055em] text-[var(--text)]">
            Overview
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            A clear view of what the supplied company records report.
          </p>
        </div>
        <Link
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-500/15 transition hover:-translate-y-0.5 hover:brightness-110"
          to="/story"
        >
          Explore company story <ArrowRight size={15} />
        </Link>
      </div>

      <CompanyHeader company={company} directors={directors} />

      <section aria-label="Filing counts" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Source filings" value={company.original_filing_count} icon={Files} detail="Original records retained" tone="blue" />
        <StatCard label="Duplicate filings" value={company.duplicate_filing_count} icon={Copy} detail="Excluded from calculations" tone="amber" />
        <StatCard label="Revised accounts" value={company.revised_filing_count} icon={FileClock} detail="Original retained in history" tone="purple" />
        <StatCard label="Financial years" value={company.financial_year_count} icon={CalendarRange} detail={`${financials.missing_financial_years.length} year(s) explicitly missing`} tone="green" />
      </section>

      <div>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--accent)]">Latest reported</p>
            <h2 className="mt-1 text-base font-bold text-[var(--text)]">Financial snapshot</h2>
          </div>
          <p className="text-[10px] text-[var(--muted)]">
            Values shown in INR lakh · {latest ? `FY ${latest.financial_year}` : "No available year"}
          </p>
        </div>
        <FinancialSummary latest={latest} />
      </div>

      <section aria-label="Financial charts" className="grid gap-4 xl:grid-cols-2">
        <RevenueChart compact periods={financials.periods} />
        <ProfitChart compact periods={financials.periods} />
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <CompanyOverview filings={filings} />
        <div className="panel p-5 sm:p-6">
          <AnomalyList anomalies={dashboardAnomalies} compact />
          {anomalies.length > dashboardAnomalies.length && (
            <Link
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
              to="/filings"
            >
              View all {anomalies.length} data-quality findings <ArrowRight size={14} />
            </Link>
          )}
        </div>
      </div>

      <DataQualitySummary anomalies={anomalies} company={company} />
      <RecentEvents events={timeline} />
    </div>
  );
}

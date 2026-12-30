import { Activity, ArrowDownRight, ArrowUpRight, BadgeAlert, Sparkles, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import AnomalyList from "../components/anomalies/AnomalyList";
import CompanyTimeline from "../components/timeline/CompanyTimeline";
import FinancialComparison from "../components/financials/FinancialComparison";
import ProfitChart from "../components/financials/ProfitChart";
import ProfitMarginChart from "../components/financials/ProfitMarginChart";
import RevenueChart from "../components/financials/RevenueChart";
import { useCompanyData } from "../hooks/useCompanyData";
import { formatDate } from "../utils/formatDate";
import { formatInrLakh } from "../utils/formatCurrency";
import type { Filing } from "../types/filing";

export default function Timeline() {
  const { company, filings, financials, timeline, anomalies } = useCompanyData();
  if (!company || !financials) return null;

  const highestRevenue = financials.periods.reduce<(typeof financials.periods)[number] | null>(
    (current, period) =>
      period.revenue_inr_lakh !== null &&
      (current?.revenue_inr_lakh === null ||
        current?.revenue_inr_lakh === undefined ||
        period.revenue_inr_lakh > current.revenue_inr_lakh)
        ? period
        : current,
    null,
  );
  const firstProfitableYear = financials.profitable_years[0];
  const revised = filings.find((filing) => filing.is_revised);
  const originalRevision = revised
    ? filings.find(
        (filing) =>
          filing.financial_year === revised.financial_year &&
          filing.revision_status === "superseded",
      )
    : undefined;
  const duplicate = filings.find((filing) => filing.is_duplicate);
  const duplicateOriginal = duplicate?.duplicate_of_record_index
    ? filings.find((filing) => filing.record_index === duplicate.duplicate_of_record_index)
    : undefined;
  const duplicateGroup = [duplicateOriginal, duplicate].filter(
    (filing): filing is Filing => filing !== undefined,
  );

  return (
    <div className="space-y-6 sm:space-y-7">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[var(--accent)]">A record-led narrative</p>
        <h1 className="mt-1 text-[clamp(1.55rem,3vw,2rem)] font-bold tracking-[-0.055em] text-[var(--text)]">
          Company story
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
          {company.company} · Built from filing events and reported accounts, with original source IDs preserved.
        </p>
      </div>

      {company.is_fictional && (
        <div className="flex items-start gap-3 rounded-2xl border border-[var(--warning)]/25 bg-[var(--warning-soft)]/60 px-4 py-3.5">
          <Sparkles className="mt-0.5 shrink-0 text-[var(--warning)]" size={17} />
          <p className="text-xs leading-relaxed text-[var(--text)]">
            <strong>Fictional demonstration data.</strong> The company and every figure in the supplied filings are made up.
          </p>
        </div>
      )}

      <section aria-label="Company milestones" className="grid gap-3 sm:grid-cols-3">
        <Milestone icon={Activity} label="Incorporated" value={formatDate(company.incorporation_date)} detail="Filing S1001" />
        <Milestone
          icon={ArrowUpRight}
          label="First profitable accounts"
          value={firstProfitableYear ? `FY ${firstProfitableYear}` : "Not reported"}
          detail={firstProfitableYear ? "Profit first reported above zero" : "No profitable period in the records"}
        />
        <Milestone
          icon={ArrowDownRight}
          label="Highest reported revenue"
          value={highestRevenue ? formatInrLakh(highestRevenue.revenue_inr_lakh) : "Not reported"}
          detail={highestRevenue ? `FY ${highestRevenue.financial_year}` : "No financial figures available"}
        />
      </section>

      <section aria-label="Financial story charts" className="grid gap-4 xl:grid-cols-2">
        <RevenueChart compact periods={financials.periods} />
        <ProfitChart compact periods={financials.periods} />
      </section>
      <ProfitMarginChart periods={financials.periods} />
      <FinancialComparison periods={financials.periods} selectedYear={null} />

      <section className="panel p-5 sm:p-6">
        <div className="mb-4 flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--warning-soft)] text-[var(--warning)]">
            <BadgeAlert size={17} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[var(--text)]">Filing decisions & context</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">Audit history is kept visible; these are not hidden or overwritten.</p>
          </div>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {duplicate && (
            <RecordDecision
              title={`Duplicate filing · ${duplicate.id}`}
              description={`${duplicateGroup.length} source records share filing ID ${duplicate.id} and the same reported accounts. One is excluded from calculations; both originals remain available.`}
              filings={duplicateGroup}
            />
          )}
          {revised && (
            <RecordDecision
              title={`Revised accounts · ${revised.id}`}
              description={
                originalRevision
                  ? `FY ${revised.financial_year} uses revised values ${formatInrLakh(revised.financials?.revenue_inr_lakh ?? null)} revenue and ${formatInrLakh(revised.financials?.profit_inr_lakh ?? null)} profit. The earlier filing ${originalRevision.id} remains in the revision history.`
                  : "The revised account is marked as the primary filing; original records remain preserved."
              }
              filings={[revised, ...(originalRevision ? [originalRevision] : [])]}
            />
          )}
        </div>
      </section>

      {financials.missing_financial_years.length > 0 && (
        <div className="rounded-2xl border border-[var(--warning)]/25 bg-[var(--warning-soft)]/60 p-4">
          <p className="text-xs font-bold text-[var(--warning)]">Missing: {financials.missing_financial_years.map((year) => `FY ${year}`).join(", ")}</p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
            No accounts filing is present for this period. The gap is not shown as zero and no values are inferred.
          </p>
        </div>
      )}

      <CompanyTimeline events={timeline} filings={filings} />
      <section>
        <div className="mb-4">
          <h2 className="text-base font-bold text-[var(--text)]">What the records flag</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">Observations are supported by filing evidence; causes are not inferred.</p>
        </div>
        <AnomalyList anomalies={anomalies} />
      </section>
      <Link className="text-xs font-semibold text-[var(--accent)] hover:underline" to="/filings">
        Explore all source filings →
      </Link>
    </div>
  );
}

function Milestone({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <article className="panel flex items-start gap-3 p-4 sm:p-5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
        <Icon size={17} />
      </span>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">{label}</p>
        <p className="mt-1 text-base font-bold text-[var(--text)]">{value}</p>
        <p className="mt-1 text-[10px] text-[var(--muted)]">{detail}</p>
      </div>
    </article>
  );
}

function RecordDecision({
  title,
  description,
  filings,
}: {
  title: string;
  description: string;
  filings: Filing[];
}) {
  return (
    <article className="panel-subtle p-4">
      <h3 className="text-xs font-bold text-[var(--text)]">{title}</h3>
      <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{description}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {filings.map((filing) => (
          <Link
            key={`${filing.id}-${filing.record_index}`}
            className="rounded-md border border-[var(--line)] bg-[var(--surface)] px-2 py-1 text-[10px] font-semibold text-[var(--accent-strong)] hover:underline"
            to={`/filings?search=${encodeURIComponent(filing.id)}`}
          >
            {filing.id} · record {filing.record_index}
          </Link>
        ))}
      </div>
    </article>
  );
}

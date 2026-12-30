import { Link } from "react-router-dom";
import type { FinancialPeriod } from "../../types/financial";
import { formatInrLakh, formatPercent } from "../../utils/formatCurrency";

interface FinancialComparisonProps {
  periods: FinancialPeriod[];
  selectedYear: string | null;
}

export default function FinancialComparison({
  periods,
  selectedYear,
}: FinancialComparisonProps) {
  const visiblePeriods = selectedYear
    ? periods.filter((period) => period.financial_year === selectedYear)
    : periods;

  return (
    <section className="panel overflow-hidden">
      <div className="flex flex-col justify-between gap-2 border-b border-[var(--line)] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <h2 className="text-sm font-bold text-[var(--text)]">Year-by-year comparison</h2>
          <p className="mt-1 text-[11px] text-[var(--muted)]">
            Figures are as reported or normalized from the cited account filings.
          </p>
        </div>
        <span className="w-fit rounded-full bg-[var(--surface-raised)] px-3 py-1.5 text-[10px] font-semibold text-[var(--muted)]">
          INR lakh
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-xs">
          <thead>
            <tr className="bg-[var(--surface-raised)] text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
              <th className="px-5 py-3 font-semibold">Financial year</th>
              <th className="px-4 py-3 font-semibold">Revenue</th>
              <th className="px-4 py-3 font-semibold">Profit / loss</th>
              <th className="px-4 py-3 font-semibold">Revenue change</th>
              <th className="px-4 py-3 font-semibold">Margin</th>
              <th className="px-4 py-3 font-semibold">Evidence</th>
            </tr>
          </thead>
          <tbody>
            {visiblePeriods.map((period) => (
              <tr
                key={period.financial_year}
                className={`border-t border-[var(--line)] transition hover:bg-[var(--surface-raised)] ${
                  period.is_missing ? "bg-[var(--warning-soft)]/40" : ""
                }`}
              >
                <th className="px-5 py-4 font-semibold text-[var(--text)]">
                  <span className="flex items-center gap-2">
                    FY {period.financial_year}
                    {period.is_missing && (
                      <span className="rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[9px] font-bold text-[var(--warning)]">
                        Missing
                      </span>
                    )}
                  </span>
                </th>
                <td className="px-4 py-4 font-medium text-[var(--text)]">
                  {formatInrLakh(period.revenue_inr_lakh)}
                </td>
                <td className={`px-4 py-4 font-medium ${
                  period.profit_inr_lakh !== null && period.profit_inr_lakh < 0
                    ? "text-[var(--negative)]"
                    : "text-[var(--text)]"
                }`}>
                  {formatInrLakh(period.profit_inr_lakh)}
                </td>
                <td className="px-4 py-4 text-[var(--muted)]">
                  {period.revenue_change_inr_lakh === null
                    ? "—"
                    : `${formatInrLakh(period.revenue_change_inr_lakh)} (${formatPercent(period.revenue_growth_pct)})`}
                </td>
                <td className="px-4 py-4 text-[var(--muted)]">{formatPercent(period.profit_margin_pct)}</td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-1.5">
                    {period.filing_ids.map((id, index) => (
                      <Link
                        key={`${id}-${index}`}
                        className="rounded-md bg-[var(--accent-soft)] px-2 py-1 text-[10px] font-semibold text-[var(--accent-strong)] hover:underline"
                        to={`/filings?search=${encodeURIComponent(id)}`}
                      >
                        {id}
                      </Link>
                    ))}
                    {period.revision_history_ids.map((id, index) => (
                      <Link
                        key={`revision-${id}-${index}`}
                        className="rounded-md border border-dashed border-[var(--line)] px-2 py-1 text-[10px] font-medium text-[var(--muted)] hover:text-[var(--accent)]"
                        title="Original filing retained in revision history"
                        to={`/filings?search=${encodeURIComponent(id)}`}
                      >
                        Original · {id}
                      </Link>
                    ))}
                    {period.filing_ids.length === 0 && period.revision_history_ids.length === 0 && (
                      <span className="text-[10px] text-[var(--muted)]">No account filing</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

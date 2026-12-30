import { Link } from "react-router-dom";
import { AlertTriangle, BookOpenCheck, CircleHelp, FileCheck2 } from "lucide-react";
import StatCard from "../dashboard/StatCard";
import SimulationCharts from "./SimulationCharts";
import type {
  HistoricalSimulationYear,
  SimulationResponse,
} from "../../types/simulation";
import { formatInr, formatInrLakh, formatPercent } from "../../utils/formatCurrency";

interface SimulationResultsProps {
  result: SimulationResponse;
}

function DataRow({
  year,
  data,
}: {
  year: string;
  data: HistoricalSimulationYear | SimulationResponse["projections"][number];
}) {
  const isActual = data.data_type === "actual";
  const isMissing = data.data_type === "missing";
  const revenue = data.revenue_inr_lakh;
  const growth = data.revenue_growth_pct;
  const profit =
    data.data_type === "actual"
      ? data.profit_inr_lakh
      : data.data_type === "projected"
        ? data.estimated_profit_inr_lakh
        : null;
  const expenses =
    data.data_type === "projected"
      ? formatInrLakh(data.estimated_expenses_inr_lakh)
      : "Not reported";
  const margin = data.profit_margin_pct;
  const filingIds = "filing_ids" in data ? data.filing_ids : [];
  const badge = isActual ? "Actual" : isMissing ? "Missing" : "Hypothetical";
  const badgeStyle = isActual
    ? "bg-[var(--positive-soft)] text-[var(--positive)]"
    : isMissing
      ? "bg-[var(--warning-soft)] text-[var(--warning)]"
      : "bg-[color-mix(in_srgb,var(--purple)_14%,transparent)] text-[var(--purple)]";

  return (
    <tr className="border-t border-[var(--line)]">
      <th className="whitespace-nowrap px-4 py-3 font-semibold text-[var(--text)]">
        FY {year}
      </th>
      <td className="whitespace-nowrap px-4 py-3 text-[var(--text)]">
        {formatInrLakh(revenue)}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-[var(--muted)]">
        {growth === null ? "—" : formatPercent(growth)}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-[var(--muted)]">{expenses}</td>
      <td className="whitespace-nowrap px-4 py-3 text-[var(--text)]">
        {formatInrLakh(profit)}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-[var(--muted)]">
        {margin === null ? "—" : formatPercent(margin)}
      </td>
      <td className="whitespace-nowrap px-4 py-3">
        <span className={`rounded-full px-2 py-1 text-[9px] font-bold ${badgeStyle}`}>
          {badge}
        </span>
      </td>
      <td className="whitespace-nowrap px-4 py-3">
        {filingIds.length > 0 ? (
          <div className="flex gap-1">
            {filingIds.map((id, index) => (
              <Link
                className="rounded-md bg-[var(--accent-soft)] px-2 py-1 text-[9px] font-semibold text-[var(--accent-strong)] hover:underline"
                key={`${id}-${index}`}
                to={`/filings?search=${encodeURIComponent(id)}`}
              >
                {id}
              </Link>
            ))}
          </div>
        ) : data.data_type === "projected" ? (
          <span className="text-[10px] text-[var(--purple)]">Model output</span>
        ) : (
          <span className="text-[10px] text-[var(--muted)]">No filing</span>
        )}
      </td>
    </tr>
  );
}

function assumptionValue(value: number, unit: string): string {
  if (unit === "INR") return formatInr(value);
  if (unit === "%") return `${value}%`;
  if (unit === "percentage points") return `${value > 0 ? "+" : ""}${value} pp`;
  return `${new Intl.NumberFormat("en-IN").format(value)} ${unit}`;
}

function sourceLabel(source: string): string {
  if (source === "filing_derived") return "Derived from filings";
  if (source === "illustrative_default") return "Illustrative default";
  return "User-entered";
}

export default function SimulationResults({ result }: SimulationResultsProps) {
  const finalProjection = result.projections[result.projections.length - 1];
  const historicalActuals = result.historical.filter(
    (year) => year.data_type !== "missing",
  );
  const latestFilingIds = result.latest_actual.filing_ids;

  return (
    <section aria-label="Simulation results" className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--purple)]">
            Hypothetical outlook · {result.projection_years} year
            {result.projection_years === 1 ? "" : "s"}
          </p>
          <h2 className="mt-1 text-lg font-bold tracking-tight text-[var(--text)]">
            {result.industry_label} scenario
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Base year: FY {result.latest_actual.financial_year} · historical
            amounts are in INR lakh
          </p>
        </div>
        <span className="w-fit rounded-full border border-[var(--purple)]/30 bg-[color-mix(in_srgb,var(--purple)_10%,transparent)] px-3 py-1.5 text-[10px] font-bold text-[var(--purple)]">
          Simulated · not a forecast
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          detail={`FY ${result.latest_actual.financial_year} · reported`}
          icon={FileCheck2}
          label="Latest actual revenue"
          prefix="₹"
          suffix=" L"
          decimals={2}
          value={result.latest_actual.revenue_inr_lakh}
        />
        <StatCard
          detail={`FY ${result.latest_actual.financial_year} · reported`}
          icon={BookOpenCheck}
          label="Latest actual profit"
          prefix="₹"
          suffix=" L"
          decimals={2}
          value={result.latest_actual.profit_inr_lakh}
        />
        <StatCard
          detail={`FY ${finalProjection.financial_year} · hypothetical`}
          icon={CircleHelp}
          label="Final projected revenue"
          prefix="₹"
          suffix=" L"
          decimals={2}
          value={finalProjection.revenue_inr_lakh}
        />
        <StatCard
          detail={`FY ${finalProjection.financial_year} · hypothetical`}
          icon={CircleHelp}
          label="Final projected profit"
          prefix="₹"
          suffix=" L"
          decimals={2}
          value={finalProjection.estimated_profit_inr_lakh}
        />
      </div>

      <SimulationCharts result={result} />

      <section className="panel overflow-hidden">
        <div className="border-b border-[var(--line)] px-5 py-4 sm:px-6">
          <h3 className="text-sm font-bold text-[var(--text)]">
            Actual history and hypothetical projections
          </h3>
          <p className="mt-1 text-[11px] text-[var(--muted)]">
            Actual expenses are not reported by the filings. Estimated expenses
            appear only for projected years.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-xs">
            <thead>
              <tr className="bg-[var(--surface-raised)] text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">
                <th className="px-4 py-3">Financial year</th>
                <th className="px-4 py-3">Revenue · INR lakh</th>
                <th className="px-4 py-3">Growth</th>
                <th className="px-4 py-3">Estimated expenses</th>
                <th className="px-4 py-3">Profit / loss · INR lakh</th>
                <th className="px-4 py-3">Margin</th>
                <th className="px-4 py-3">Data type</th>
                <th className="px-4 py-3">Evidence / source</th>
              </tr>
            </thead>
            <tbody>
              <tr className="bg-[var(--surface-raised)]/60">
                <th
                  className="px-4 py-3 text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]"
                  colSpan={8}
                >
                  Historical filings · actual values
                </th>
              </tr>
              {result.historical.map((year) => (
                <DataRow data={year} key={`actual-${year.financial_year}`} year={year.financial_year} />
              ))}
              <tr className="bg-[var(--surface-raised)]/60">
                <th
                  className="px-4 py-3 text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]"
                  colSpan={8}
                >
                  Hypothetical projections · estimated values
                </th>
              </tr>
              {result.projections.map((year) => (
                <DataRow data={year} key={`projection-${year.financial_year}`} year={year.financial_year} />
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="panel p-4 sm:p-5">
          <h3 className="text-sm font-bold text-[var(--text)]">Assumptions used</h3>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted)]">
            Filing facts and user assumptions are labeled separately. Filing
            evidence for the base year:{" "}
            {latestFilingIds.length ? (
              latestFilingIds.map((id, index) => (
                <Link
                  className="ml-1 font-semibold text-[var(--accent-strong)] hover:underline"
                  key={`${id}-${index}`}
                  to={`/filings?search=${encodeURIComponent(id)}`}
                >
                  {id}
                </Link>
              ))
            ) : (
              "none available"
            )}
          </p>
          <ul className="mt-4 space-y-3">
            {result.assumptions.map((assumption) => (
              <li
                className="flex items-start justify-between gap-4 border-t border-[var(--line)] pt-3"
                key={assumption.key}
              >
                <div>
                  <p className="text-[11px] font-semibold text-[var(--text)]">
                    {assumption.label}
                  </p>
                  <p className="mt-1 text-[10px] leading-relaxed text-[var(--muted)]">
                    {assumption.explanation}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs font-bold text-[var(--text)]">
                    {assumptionValue(assumption.value, assumption.unit)}
                  </p>
                  <p className="mt-1 text-[9px] font-medium text-[var(--muted)]">
                    {sourceLabel(assumption.source)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-4">
          <section className="panel p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="text-[var(--warning)]" size={16} />
              <h3 className="text-sm font-bold text-[var(--text)]">
                Warnings and limitations
              </h3>
            </div>
            <ul className="mt-3 space-y-2">
              {result.warnings.map((warning) => (
                <li
                  className="flex gap-2 text-[11px] leading-relaxed text-[var(--muted)]"
                  key={warning}
                >
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--warning)]" />
                  {warning}
                </li>
              ))}
            </ul>
          </section>
          <section className="panel p-4 sm:p-5">
            <h3 className="text-sm font-bold text-[var(--text)]">
              Calculation methodology
            </h3>
            <ol className="mt-3 space-y-2">
              {result.methodology.map((step, index) => (
                <li
                  className="flex gap-2 text-[11px] leading-relaxed text-[var(--muted)]"
                  key={step}
                >
                  <span className="font-bold text-[var(--accent)]">{index + 1}.</span>
                  {step}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>

      {historicalActuals.length === 0 && (
        <p className="text-xs text-[var(--warning)]" role="note">
          No actual financial periods are available to show.
        </p>
      )}
    </section>
  );
}

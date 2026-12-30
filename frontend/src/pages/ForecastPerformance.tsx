import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import ForecastMetricChart from "../components/financials/ForecastMetricChart";
import { useCompanyData } from "../hooks/useCompanyData";
import { forecastService } from "../services/forecastService";
import type {
  ForecastPerformanceResponse,
  ForecastYearComparison,
} from "../types/forecast";
import { formatInrLakh } from "../utils/formatCurrency";

export default function ForecastPerformance() {
  const { company, financials } = useCompanyData();
  const [data, setData] = useState<ForecastPerformanceResponse | null>(null);
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    forecastService
      .getPerformance(undefined, controller.signal)
      .then((response) => {
        setData(response);
        setSelectedRunId(response.selected_run_id);
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            reason instanceof Error
              ? reason.message
              : "Unable to load forecast comparisons.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, []);

  async function loadRun(runId: string | null) {
    setIsLoading(true);
    setError(null);
    try {
      const response = await forecastService.getPerformance(runId ?? undefined);
      setData(response);
      setSelectedRunId(response.selected_run_id);
    } catch (reason: unknown) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Unable to load the selected forecast snapshot.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function generateForecast() {
    setIsGenerating(true);
    setError(null);
    try {
      const response = await forecastService.generate();
      setData(response);
      setSelectedRunId(response.selected_run_id);
    } catch (reason: unknown) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Unable to create a forecast snapshot.",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  if (isLoading && !data) {
    return (
      <section
        aria-live="polite"
        className="panel flex min-h-56 items-center justify-center p-6 text-sm text-[var(--muted)]"
      >
        Loading actuals and saved forecast history…
      </section>
    );
  }

  if (error && !data) {
    return (
      <section className="panel mx-auto max-w-xl p-6 text-center" role="alert">
        <AlertTriangle className="mx-auto text-[var(--negative)]" size={22} />
        <h1 className="mt-3 text-base font-bold text-[var(--text)]">
          Forecast performance is unavailable
        </h1>
        <p className="mt-2 break-words text-sm text-[var(--muted)]">{error}</p>
        <button
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:brightness-110"
          onClick={() => void loadRun(null)}
          type="button"
        >
          <RefreshCw size={15} />
          Retry
        </button>
      </section>
    );
  }

  const comparisons = data?.comparisons ?? [];
  const runs = data?.runs ?? [];
  const selectedRun = runs.find((run) => run.run_id === selectedRunId);
  const matchedCount = comparisons.filter(
    (item) =>
      (item.actual_revenue_inr_lakh !== null &&
        item.predicted_revenue_inr_lakh !== null) ||
      (item.actual_profit_inr_lakh !== null &&
        item.predicted_profit_inr_lakh !== null),
  ).length;
  const forecastCount = comparisons.filter(
    (item) =>
      item.predicted_revenue_inr_lakh !== null ||
      item.predicted_profit_inr_lakh !== null,
  ).length;

  return (
    <div className="space-y-6 sm:space-y-7">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[var(--purple)]">
            Forecast benchmark
          </p>
          <h1 className="mt-1 text-[clamp(1.55rem,3vw,2rem)] font-bold tracking-[-0.055em] text-[var(--text)]">
            Forecast Performance
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {company?.company ?? financials?.company ?? "Company"} · actual
            filing values compared with a saved baseline forecast.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {runs.length > 1 && (
            <label className="sr-only" htmlFor="forecast-run">
              Select saved forecast snapshot
            </label>
          )}
          {runs.length > 1 && (
            <select
              className="input-control max-w-full px-3 text-xs"
              id="forecast-run"
              onChange={(event) =>
                void loadRun(event.currentTarget.value || null)
              }
              value={selectedRunId ?? ""}
            >
              {runs.map((run) => (
                <option key={run.run_id} value={run.run_id}>
                  {new Date(run.created_at).toLocaleString()} · {run.model_name}
                </option>
              ))}
            </select>
          )}
          <button
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 text-xs font-semibold text-[var(--text)] transition hover:bg-[var(--surface-raised)] disabled:opacity-60"
            disabled={isLoading}
            onClick={() => void loadRun(selectedRunId)}
            type="button"
          >
            <RefreshCw className={isLoading ? "animate-spin" : ""} size={14} />
            Refresh
          </button>
          <button
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isLoading || isGenerating || !financials?.periods.length}
            onClick={() => void generateForecast()}
            type="button"
          >
            <TrendingUp size={15} />
            {isGenerating ? "Saving snapshot…" : "Generate baseline"}
          </button>
        </div>
      </header>

      {error && (
        <div
          className="flex items-start gap-3 rounded-2xl border border-[var(--negative)]/25 bg-[var(--negative-soft)] p-4 text-sm text-[var(--negative)]"
          role="alert"
        >
          <AlertTriangle className="mt-0.5 shrink-0" size={17} />
          <p className="break-words">{error}</p>
        </div>
      )}

      <section
        className="flex flex-col gap-3 rounded-2xl border border-[var(--warning)]/30 bg-[var(--warning-soft)]/70 p-4 sm:flex-row sm:items-start sm:p-5"
        role="note"
      >
        <AlertTriangle
          className="mt-0.5 shrink-0 text-[var(--warning)]"
          size={19}
        />
        <div>
          <h2 className="text-xs font-bold text-[var(--text)]">
            Exploratory baseline only — not ML
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
            {data?.limitations[0]} {data?.limitations[1]} Forecasts are kept
            separate from What-If scenario outputs and are not a guarantee or
            financial advice.
          </p>
        </div>
      </section>

      <section
        aria-label="Forecast summary"
        className="grid gap-3 sm:grid-cols-3"
      >
        <SummaryCard
          label="Actual filing years"
          value={
            financials?.periods.filter((period) => !period.is_missing).length ??
            0
          }
          detail="from normalized financial records"
          icon={CalendarClock}
        />
        <SummaryCard
          label="Forecast values"
          value={forecastCount}
          detail={selectedRun ? selectedRun.model_name : "no saved run selected"}
          icon={TrendingUp}
        />
        <SummaryCard
          label="Years with actual comparison"
          value={matchedCount}
          detail="missing actuals are excluded"
          icon={AlertTriangle}
        />
      </section>

      {data?.selected_run_id && selectedRun && (
        <section className="panel flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="text-sm font-bold text-[var(--text)]">
              Saved forecast snapshot
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Created {new Date(selectedRun.created_at).toLocaleString()} ·{" "}
              {selectedRun.model_name} · {selectedRun.record_count} forecast
              periods
            </p>
          </div>
          <span className="w-fit rounded-full bg-[color-mix(in_srgb,var(--purple)_14%,transparent)] px-3 py-1.5 text-[10px] font-bold text-[var(--purple)]">
            Immutable saved values
          </span>
        </section>
      )}

      {!runs.length && !isLoading && (
        <section className="panel p-5 sm:p-6">
          <h2 className="text-sm font-bold text-[var(--text)]">
            No forecast snapshot yet
          </h2>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[var(--muted)]">
            Generate an explicitly labeled naïve baseline to view chronological
            walk-forward comparisons and a next-financial-year reference. The
            forecast records will be saved independently; later actual filings
            will be joined to those saved predictions without replacing them.
          </p>
        </section>
      )}

      {data && (
        <>
          <section
            aria-label="Actual and predicted financial charts"
            className="grid gap-4 xl:grid-cols-2"
          >
            <ForecastMetricChart
              comparisons={comparisons}
              metric="revenue"
            />
            <ForecastMetricChart comparisons={comparisons} metric="profit" />
          </section>

          <section className="panel overflow-hidden">
            <div className="border-b border-[var(--line)] px-5 py-4 sm:px-6">
              <h2 className="text-sm font-bold text-[var(--text)]">
                Financial-year comparison
              </h2>
              <p className="mt-1 text-[11px] text-[var(--muted)]">
                Difference = actual − predicted. Percentage error uses absolute
                actual as the denominator; it is unavailable when actual is
                missing or zero.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1160px] text-left text-xs">
                <thead>
                  <tr className="bg-[var(--surface-raised)] text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">
                    <th className="px-4 py-3">Financial year</th>
                    <th className="px-4 py-3">Actual revenue · INR lakh</th>
                    <th className="px-4 py-3">Predicted revenue</th>
                    <th className="px-4 py-3">Revenue difference</th>
                    <th className="px-4 py-3">Revenue error</th>
                    <th className="px-4 py-3">Actual profit · INR lakh</th>
                    <th className="px-4 py-3">Predicted profit</th>
                    <th className="px-4 py-3">Profit difference</th>
                    <th className="px-4 py-3">Profit error</th>
                    <th className="px-4 py-3">Filing evidence</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisons.map((comparison) => (
                    <ComparisonRow
                      comparison={comparison}
                      key={comparison.financial_year}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            {data.missing_financial_years.length > 0 && (
              <p className="border-t border-[var(--line)] px-5 py-3 text-[10px] text-[var(--warning)]">
                Missing filing years:{" "}
                {data.missing_financial_years
                  .map((year) => `FY ${year}`)
                  .join(", ")}
                . No missing value is treated as zero.
              </p>
            )}
          </section>

          <section className="panel p-4 sm:p-5">
            <h2 className="text-sm font-bold text-[var(--text)]">
              Method and limitations
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
              {data.method}
            </p>
            <ul className="mt-3 space-y-2">
              {data.limitations.map((limitation) => (
                <li
                  className="flex gap-2 text-[11px] leading-relaxed text-[var(--muted)]"
                  key={limitation}
                >
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--warning)]" />
                  {limitation}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[10px] leading-relaxed text-[var(--muted)]">
              Actual filing references link to the filing explorer. Forecast
              basis references identify the prior-year filing used by this
              baseline.
            </p>
          </section>
        </>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: number;
  detail: string;
  icon: typeof TrendingUp;
}) {
  return (
    <section className="panel flex items-center gap-3 p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-strong)]">
        <Icon size={18} />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
          {label}
        </p>
        <p className="mt-1 text-lg font-bold text-[var(--text)]">{value}</p>
        <p className="truncate text-[10px] text-[var(--muted)]">{detail}</p>
      </div>
    </section>
  );
}

function formatDifference(value: number | null): string {
  if (value === null) return "—";
  return `${value > 0 ? "+" : ""}${formatInrLakh(value)}`;
}

function formatErrorPercent(value: number | null): string {
  if (value === null) return "—";
  return `${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(value)}%`;
}

function ComparisonRow({
  comparison,
}: {
  comparison: ForecastYearComparison;
}) {
  const forecastLabel =
    comparison.forecast_type === "walk_forward_backtest"
      ? "Walk-forward"
      : comparison.forecast_type === "next_year_baseline"
        ? "Next-year baseline"
        : "No forecast";

  return (
    <tr className="border-t border-[var(--line)]">
      <th className="whitespace-nowrap px-4 py-3 font-semibold text-[var(--text)]">
        <span>FY {comparison.financial_year}</span>
        {comparison.is_missing && (
          <span className="ml-2 rounded-full bg-[var(--warning-soft)] px-2 py-1 text-[9px] font-bold text-[var(--warning)]">
            Missing
          </span>
        )}
        <span className="mt-1 block text-[9px] font-medium text-[var(--muted)]">
          {forecastLabel}
        </span>
      </th>
      <td className="whitespace-nowrap px-4 py-3 text-[var(--text)]">
        {formatInrLakh(comparison.actual_revenue_inr_lakh)}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-[var(--purple)]">
        {formatInrLakh(comparison.predicted_revenue_inr_lakh)}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-[var(--muted)]">
        {formatDifference(comparison.revenue_difference_inr_lakh)}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-[var(--muted)]">
        {formatErrorPercent(comparison.revenue_percentage_error_pct)}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-[var(--text)]">
        {formatInrLakh(comparison.actual_profit_inr_lakh)}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-[var(--purple)]">
        {formatInrLakh(comparison.predicted_profit_inr_lakh)}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-[var(--muted)]">
        {formatDifference(comparison.profit_difference_inr_lakh)}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-[var(--muted)]">
        {formatErrorPercent(comparison.profit_percentage_error_pct)}
      </td>
      <td className="max-w-52 px-4 py-3">
        <div className="flex flex-wrap gap-1">
          {comparison.actual_filing_ids.map((id) => (
            <Link
              className="rounded-md bg-[var(--accent-soft)] px-2 py-1 text-[9px] font-semibold text-[var(--accent-strong)] hover:underline"
              key={`actual-${id}`}
              to={`/filings?search=${encodeURIComponent(id)}`}
            >
              {id}
            </Link>
          ))}
          {comparison.forecast_basis_filing_ids.map((id) => (
            <Link
              className="rounded-md bg-[color-mix(in_srgb,var(--purple)_14%,transparent)] px-2 py-1 text-[9px] font-semibold text-[var(--purple)] hover:underline"
              key={`basis-${id}`}
              title="Prior-year filing used as forecast basis"
              to={`/filings?search=${encodeURIComponent(id)}`}
            >
              Basis · {id}
            </Link>
          ))}
          {comparison.actual_filing_ids.length === 0 &&
            comparison.forecast_basis_filing_ids.length === 0 && (
              <span className="text-[10px] text-[var(--muted)]">—</span>
            )}
        </div>
      </td>
    </tr>
  );
}

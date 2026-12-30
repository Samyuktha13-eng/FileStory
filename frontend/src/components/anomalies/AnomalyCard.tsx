import { AlertTriangle, ArrowUpRight, Info } from "lucide-react";
import { Link } from "react-router-dom";
import type { Anomaly, AnomalyCategory } from "../../types/anomaly";

const categoryLabels: Record<AnomalyCategory, string> = {
  revenue_movement: "Revenue movement",
  profit_movement: "Profit movement",
  missing_financial_year: "Missing financial year",
  duplicate_filing: "Duplicate filing",
  chronology_inconsistency: "Chronology note",
};

export default function AnomalyCard({ anomaly }: { anomaly: Anomaly }) {
  const isWarning = anomaly.severity === "warning";
  return (
    <article className="panel p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            isWarning
              ? "bg-[var(--warning-soft)] text-[var(--warning)]"
              : "bg-[var(--accent-soft)] text-[var(--accent)]"
          }`}
        >
          {isWarning ? <AlertTriangle size={17} /> : <Info size={17} />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--muted)]">
              {categoryLabels[anomaly.category]}
            </span>
            {anomaly.financial_year && (
              <span className="rounded-full bg-[var(--surface-raised)] px-2 py-0.5 text-[9px] font-semibold text-[var(--muted)]">
                FY {anomaly.financial_year}
              </span>
            )}
          </div>
          <h3 className="mt-2 text-sm font-semibold leading-relaxed text-[var(--text)]">
            {anomaly.message}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">{anomaly.explanation}</p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">
              Evidence
            </span>
            {anomaly.filing_ids.length ? (
              anomaly.filing_ids.map((id, index) => (
                <Link
                  key={`${id}-${index}`}
                  className="inline-flex items-center gap-0.5 rounded-md border border-[var(--line)] bg-[var(--surface-raised)] px-2 py-1 text-[10px] font-semibold text-[var(--accent-strong)] hover:border-[var(--accent)]"
                  to={`/filings?search=${encodeURIComponent(id)}`}
                >
                  {id} <ArrowUpRight size={10} />
                </Link>
              ))
            ) : (
              <span className="text-[10px] italic text-[var(--muted)]">No filing exists for this missing year</span>
            )}
            {anomaly.record_indexes.length > 0 && (
              <span className="ml-1 text-[9px] text-[var(--muted)]">
                Source records {anomaly.record_indexes.join(" & ")}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

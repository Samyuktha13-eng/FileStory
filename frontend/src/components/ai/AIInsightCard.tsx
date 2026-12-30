import { Building2, Sparkles } from "lucide-react";
import type { CompanyResponse } from "../../types/company";

interface AIInsightCardProps {
  company: CompanyResponse | null;
}

export default function AIInsightCard({ company }: AIInsightCardProps) {
  return (
    <section
      aria-label="Analyst company context"
      className="panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
          <Building2 size={18} />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
            Current company context
          </p>
          <p className="mt-1 truncate text-sm font-bold text-[var(--text)]">
            {company?.company ?? "Company data unavailable"}
          </p>
          {company?.is_fictional ? (
            <p className="mt-1 text-[10px] font-semibold text-[var(--warning)]">
              Fictional demonstration data · not a real company
            </p>
          ) : null}
        </div>
      </div>
      <div className="flex items-start gap-2 rounded-xl bg-[var(--surface-raised)] p-3 sm:max-w-md">
        <Sparkles className="mt-0.5 shrink-0 text-[var(--purple)]" size={15} />
        <p className="text-[10px] leading-relaxed text-[var(--muted)]">
          Answers use the backend filing and financial analysis. Financial
          calculations stay deterministic; the AI explains retrieved facts and
          cites source filings.
        </p>
      </div>
    </section>
  );
}


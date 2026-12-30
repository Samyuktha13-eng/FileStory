import { Building2, CalendarDays, Users } from "lucide-react";
import type { CompanyResponse } from "../../types/company";
import { formatDate } from "../../utils/formatDate";

interface CompanyHeaderProps {
  company: CompanyResponse;
  directors: string[];
}

export default function CompanyHeader({ company, directors }: CompanyHeaderProps) {
  return (
    <section className="panel relative overflow-hidden p-5 sm:p-7">
      <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[var(--accent-soft)] opacity-80 blur-3xl" />
      <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="flex min-w-0 items-start gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#526cf3] to-[#8561e8] text-white shadow-lg shadow-indigo-500/20">
            <Building2 size={27} strokeWidth={1.7} />
          </span>
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.17em] text-[var(--accent)]">
                Company profile
              </span>
              {company.is_fictional && (
                <span className="rounded-full border border-[var(--warning)]/20 bg-[var(--warning-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--warning)]">
                  Fictional demo data
                </span>
              )}
            </div>
            <h2 className="max-w-3xl text-[clamp(1.45rem,3vw,2.15rem)] font-bold leading-tight tracking-[-0.055em] text-[var(--text)]">
              {company.company}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
              A filing-backed view of the company’s history, financial performance and record quality.
            </p>
          </div>
        </div>
        <div className="relative grid gap-3 border-t border-[var(--line)] pt-4 sm:grid-cols-2 sm:border-t-0 sm:pt-0 lg:min-w-[310px] lg:border-l lg:pl-7">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface-raised)] text-[var(--muted)]">
              <CalendarDays size={17} />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">Incorporated</p>
              <p className="mt-0.5 text-sm font-semibold text-[var(--text)]">
                {formatDate(company.incorporation_date)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface-raised)] text-[var(--muted)]">
              <Users size={17} />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                Directors on record
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[var(--text)]">{directors.length} recorded</p>
            </div>
          </div>
        </div>
      </div>
      {directors.length > 0 && (
        <div className="relative mt-6 flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-4">
          <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            Directors in available records
          </span>
          {directors.map((director) => (
            <span
              key={director}
              className="rounded-full border border-[var(--line)] bg-[var(--surface-raised)] px-3 py-1.5 text-xs font-medium text-[var(--text)]"
            >
              {director}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}

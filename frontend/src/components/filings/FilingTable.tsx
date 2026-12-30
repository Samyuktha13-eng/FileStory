import { ArrowUpRight, Copy, FileClock, FileText, type LucideIcon } from "lucide-react";
import type { Filing } from "../../types/filing";
import { formatDate } from "../../utils/formatDate";
import EmptyState from "../common/EmptyState";
import FilingDetails from "./FilingDetails";
import type { FilingFilter } from "./FilingFilters";

interface FilingTableProps {
  filings: Filing[];
  search: string;
  filter: FilingFilter;
}

function matchesFilter(filing: Filing, filter: FilingFilter): boolean {
  if (filter === "duplicate") return filing.is_duplicate;
  if (filter === "revised") return filing.is_revised;
  if (filter === "accounts") return filing.form.toLowerCase() === "accounts";
  if (filter === "corporate") return filing.form.toLowerCase() !== "accounts";
  return true;
}

export default function FilingTable({ filings, search, filter }: FilingTableProps) {
  const normalizedSearch = search.trim().toLowerCase();
  const visibleFilings = [...filings]
    .filter((filing) => {
      const matchesSearch =
        !normalizedSearch ||
        filing.id.toLowerCase().includes(normalizedSearch) ||
        filing.form.toLowerCase().includes(normalizedSearch) ||
        (filing.financial_year ?? "").toLowerCase().includes(normalizedSearch) ||
        filing.filed_date.includes(normalizedSearch) ||
        JSON.stringify(filing.original_record).toLowerCase().includes(normalizedSearch);
      return matchesSearch && matchesFilter(filing, filter);
    })
    .sort((left, right) => right.filed_date.localeCompare(left.filed_date) || right.record_index - left.record_index);

  return (
    <section className="panel overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-sm font-bold text-[var(--text)]">Original filing register</h2>
          <p className="mt-1 text-[11px] text-[var(--muted)]">
            Expand a record to inspect its preserved source and normalized values.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[var(--surface-raised)] px-3 py-1.5 text-[10px] font-semibold text-[var(--muted)]">
          {visibleFilings.length} / {filings.length}
        </span>
      </div>
      {visibleFilings.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="bg-[var(--surface-raised)] text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                <th className="px-5 py-3 font-semibold">Filing</th>
                <th className="px-4 py-3 font-semibold">Date filed</th>
                <th className="px-4 py-3 font-semibold">Financial year</th>
                <th className="px-4 py-3 font-semibold">Record status</th>
              </tr>
            </thead>
            <tbody>
              {visibleFilings.map((filing) => (
                <tr key={`${filing.id}-${filing.record_index}`} className="border-t border-[var(--line)] align-top hover:bg-[var(--surface-raised)]">
                  <td className="px-5 py-4">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                        <FileText size={15} />
                      </span>
                      <div>
                        <p className="font-bold text-[var(--text)]">{filing.form}</p>
                        <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-[var(--accent)]">
                          {filing.id}
                          <ArrowUpRight size={10} />
                          <span className="font-normal text-[var(--muted)]">record {filing.record_index}</span>
                        </p>
                        <FilingDetails filing={filing} />
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-[var(--text)]">{formatDate(filing.filed_date)}</td>
                  <td className="px-4 py-4 text-[var(--muted)]">{filing.financial_year ? `FY ${filing.financial_year}` : "—"}</td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {filing.is_duplicate ? (
                        <Status icon={Copy} label="Duplicate · not counted twice" tone="amber" />
                      ) : filing.is_revised ? (
                        <Status icon={FileClock} label="Revised · primary" tone="purple" />
                      ) : filing.revision_status === "superseded" ? (
                        <Status icon={FileClock} label="Earlier version · retained" tone="blue" />
                      ) : filing.is_primary_financial ? (
                        <Status icon={FileText} label="Primary accounts" tone="green" />
                      ) : (
                        <span className="text-[10px] text-[var(--muted)]">Source record</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-4">
          <EmptyState title="No matching filings" description="Try another search term or filter." />
        </div>
      )}
    </section>
  );
}

function Status({
  icon: Icon,
  label,
  tone,
}: {
  icon: LucideIcon;
  label: string;
  tone: "amber" | "purple" | "blue" | "green";
}) {
  const colors = {
    amber: "bg-[var(--warning-soft)] text-[var(--warning)]",
    purple: "bg-[var(--surface-tinted)] text-[var(--purple)]",
    blue: "bg-[var(--accent-soft)] text-[var(--accent-strong)]",
    green: "bg-[var(--positive-soft)] text-[var(--positive)]",
  }[tone];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[9px] font-bold ${colors}`}>
      <Icon size={11} /> {label}
    </span>
  );
}

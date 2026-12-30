import type { FinancialPeriod } from "../../types/financial";

interface YearSelectorProps {
  periods: FinancialPeriod[];
  selectedYear: string | null;
  onSelect: (year: string | null) => void;
}

export default function YearSelector({
  periods,
  selectedYear,
  onSelect,
}: YearSelectorProps) {
  return (
    <div aria-label="Filter financial year" className="nav-scroll flex gap-2 overflow-x-auto pb-1" role="group">
      <button
        aria-pressed={selectedYear === null}
        className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
          selectedYear === null
            ? "bg-[var(--accent)] text-white shadow-md shadow-indigo-500/15"
            : "border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
        }`}
        onClick={() => onSelect(null)}
        type="button"
      >
        All years
      </button>
      {periods.map((period) => (
        <button
          key={period.financial_year}
          aria-pressed={selectedYear === period.financial_year}
          className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
            selectedYear === period.financial_year
              ? "bg-[var(--accent)] text-white shadow-md shadow-indigo-500/15"
              : period.is_missing
                ? "border border-dashed border-[var(--warning)]/50 bg-[var(--warning-soft)] text-[var(--warning)]"
                : "border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
          }`}
          onClick={() => onSelect(period.financial_year)}
          type="button"
        >
          {period.financial_year}
          {period.is_missing ? " · missing" : ""}
        </button>
      ))}
    </div>
  );
}

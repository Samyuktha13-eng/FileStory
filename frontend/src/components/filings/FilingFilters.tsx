import { Search, SlidersHorizontal, X } from "lucide-react";

export type FilingFilter = "all" | "accounts" | "duplicate" | "revised" | "corporate";

interface FilingFiltersProps {
  search: string;
  filter: FilingFilter;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: FilingFilter) => void;
}

const options: { value: FilingFilter; label: string }[] = [
  { value: "all", label: "All filing types" },
  { value: "accounts", label: "Accounts" },
  { value: "duplicate", label: "Duplicates" },
  { value: "revised", label: "Revised filings" },
  { value: "corporate", label: "Corporate events" },
];

export default function FilingFilters({
  search,
  filter,
  onSearchChange,
  onFilterChange,
}: FilingFiltersProps) {
  return (
    <div className="panel flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:p-4">
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">Search filing ID, type, year or filing contents</span>
        <Search
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
          size={16}
        />
        <input
          className="input-control w-full pl-10 pr-10 text-xs"
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search filing ID, type, financial year…"
          type="search"
          value={search}
        />
        {search && (
          <button
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[var(--muted)] hover:bg-[var(--surface-raised)]"
            onClick={() => onSearchChange("")}
            type="button"
          >
            <X size={14} />
          </button>
        )}
      </label>
      <label className="flex shrink-0 items-center gap-2">
        <SlidersHorizontal aria-hidden="true" className="text-[var(--muted)]" size={15} />
        <span className="sr-only">Filter filings</span>
        <select
          className="input-control min-w-[165px] px-3 text-xs font-medium"
          onChange={(event) => onFilterChange(event.target.value as FilingFilter)}
          value={filter}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>
    </div>
  );
}

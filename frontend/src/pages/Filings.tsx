import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AnomalyList from "../components/anomalies/AnomalyList";
import DataQualitySummary from "../components/anomalies/DataQualitySummary";
import FilingFilters, { type FilingFilter } from "../components/filings/FilingFilters";
import FilingTable from "../components/filings/FilingTable";
import { useCompanyData } from "../hooks/useCompanyData";

export default function Filings() {
  const { company, filings, anomalies } = useCompanyData();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const [filter, setFilter] = useState<FilingFilter>("all");
  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => setSearchInput(search), [search]);

  if (!company) return null;

  function updateSearch(value: string) {
    setSearchInput(value);
    const next = new URLSearchParams(searchParams);
    if (value) next.set("search", value);
    else next.delete("search");
    setSearchParams(next, { replace: true });
  }

  return (
    <div className="space-y-6 sm:space-y-7">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[var(--accent)]">Source & audit</p>
        <h1 className="mt-1 text-[clamp(1.55rem,3vw,2rem)] font-bold tracking-[-0.055em] text-[var(--text)]">
          Filings & data quality
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[var(--muted)]">
          Search original company filings, inspect normalized values and review every flagged record.
        </p>
      </div>

      <DataQualitySummary anomalies={anomalies} company={company} />
      <FilingFilters
        filter={filter}
        onFilterChange={setFilter}
        onSearchChange={updateSearch}
        search={searchInput}
      />
      <FilingTable filter={filter} filings={filings} search={searchInput} />
      <section>
        <div className="mb-4">
          <h2 className="text-base font-bold text-[var(--text)]">Data-quality findings</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Rule-based flags include explanations and source filing IDs. No cause is inferred.
          </p>
        </div>
        <AnomalyList anomalies={anomalies} />
      </section>
      {company.note && (
        <p className="rounded-xl border border-[var(--line)] bg-[var(--surface-raised)] px-4 py-3 text-xs leading-relaxed text-[var(--muted)]">
          Dataset note: {company.note}
        </p>
      )}
    </div>
  );
}

import type { Filing } from "../types/filing";
import type { FinancialPeriod } from "../types/financial";

export function latestReportedPeriod(periods: FinancialPeriod[]): FinancialPeriod | null {
  return [...periods].reverse().find(
    (period) =>
      !period.is_missing &&
      (period.revenue_inr_lakh !== null || period.profit_inr_lakh !== null),
  ) ?? null;
}

export function directorsFromFilings(filings: Filing[]): string[] {
  const ordered = [...filings].sort((left, right) =>
    left.filed_date.localeCompare(right.filed_date) || left.record_index - right.record_index,
  );
  const directors = new Set<string>();

  for (const filing of ordered) {
    const original = filing.original_record;
    const form = filing.form.toLowerCase();
    if (form === "incorporation" && Array.isArray(original.directors)) {
      for (const name of original.directors) {
        if (typeof name === "string") directors.add(name);
      }
    } else if (form === "director joined" && typeof original.name === "string") {
      directors.add(original.name);
    } else if (form === "director left" && typeof original.name === "string") {
      directors.delete(original.name);
    }
  }

  return [...directors];
}

export function filingMatchesEvent(filing: Filing, event: {
  filing_id: string;
  original_record: Record<string, unknown>;
}): boolean {
  return (
    filing.id === event.filing_id &&
    filing.original_record.filed === event.original_record.filed &&
    filing.original_record.form === event.original_record.form
  );
}

export function isPositive(value: number | null): boolean {
  return value !== null && value > 0;
}

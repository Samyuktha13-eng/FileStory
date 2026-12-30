import { AlertTriangle, CopyCheck, FileClock, CalendarX } from "lucide-react";
import type { Anomaly } from "../../types/anomaly";
import type { CompanyResponse } from "../../types/company";

interface DataQualitySummaryProps {
  company: CompanyResponse;
  anomalies: Anomaly[];
}

export default function DataQualitySummary({ company, anomalies }: DataQualitySummaryProps) {
  const highMovementCount = anomalies.filter(
    (anomaly) => anomaly.category === "revenue_movement" || anomaly.category === "profit_movement",
  ).length;

  const items = [
    { label: "Duplicate records", value: company.duplicate_filing_count, icon: CopyCheck, tone: "amber" },
    { label: "Revised accounts", value: company.revised_filing_count, icon: FileClock, tone: "blue" },
    { label: "Missing years", value: company.missing_financial_years.length, icon: CalendarX, tone: "amber" },
    { label: "Large movements", value: highMovementCount, icon: AlertTriangle, tone: "purple" },
  ] as const;

  return (
    <section aria-label="Data quality summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map(({ label, value, icon: Icon, tone }) => {
        const color = tone === "blue"
          ? "text-[var(--accent)] bg-[var(--accent-soft)]"
          : tone === "purple"
            ? "text-[var(--purple)] bg-[var(--surface-tinted)]"
            : "text-[var(--warning)] bg-[var(--warning-soft)]";
        return (
          <article key={label} className="panel flex items-center gap-3 p-4">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${color}`}>
              <Icon size={17} />
            </span>
            <div>
              <p className="text-xl font-bold tracking-tight text-[var(--text)]">{value}</p>
              <p className="text-[10px] font-medium text-[var(--muted)]">{label}</p>
            </div>
          </article>
        );
      })}
    </section>
  );
}

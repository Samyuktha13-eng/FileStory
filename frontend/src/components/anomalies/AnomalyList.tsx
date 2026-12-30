import { AlertTriangle } from "lucide-react";
import type { Anomaly } from "../../types/anomaly";
import AnomalyCard from "./AnomalyCard";
import EmptyState from "../common/EmptyState";

interface AnomalyListProps {
  anomalies: Anomaly[];
  limit?: number;
  compact?: boolean;
}

export default function AnomalyList({ anomalies, limit, compact = false }: AnomalyListProps) {
  const visible = typeof limit === "number" ? anomalies.slice(0, limit) : anomalies;
  return (
    <section>
      {!compact && (
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--warning-soft)] text-[var(--warning)]">
            <AlertTriangle size={16} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[var(--text)]">Record quality & unusual movements</h2>
            <p className="text-[10px] text-[var(--muted)]">Rule-based observations · no causes inferred</p>
          </div>
        </div>
      )}
      {visible.length ? (
        <div className="grid gap-3">
          {visible.map((anomaly, index) => (
            <AnomalyCard
              key={`${anomaly.category}-${anomaly.financial_year ?? "record"}-${index}`}
              anomaly={anomaly}
            />
          ))}
        </div>
      ) : (
        <EmptyState title="No flagged data issues" description="No anomalies were returned for this dataset." />
      )}
    </section>
  );
}

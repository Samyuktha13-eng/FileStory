export type AnomalyCategory =
  | "revenue_movement"
  | "profit_movement"
  | "missing_financial_year"
  | "duplicate_filing"
  | "chronology_inconsistency";

export interface Anomaly {
  category: AnomalyCategory;
  severity: "info" | "warning";
  financial_year: string | null;
  message: string;
  explanation: string;
  filing_ids: string[];
  record_indexes: number[];
}

export interface AnomaliesResponse {
  company: string;
  anomalies: Anomaly[];
}

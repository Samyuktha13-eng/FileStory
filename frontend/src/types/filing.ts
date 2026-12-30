export interface NormalizedFinancials {
  unit_original: string | null;
  revenue_original: number | null;
  profit_original: number | null;
  revenue_inr_lakh: number | null;
  profit_inr_lakh: number | null;
}

export interface Filing {
  id: string;
  form: string;
  filed_date: string;
  financial_year: string | null;
  original_record: Record<string, unknown>;
  financials: NormalizedFinancials | null;
  is_duplicate: boolean;
  duplicate_of_record_index: number | null;
  record_index: number;
  is_revised: boolean;
  is_primary_financial: boolean | null;
  revision_status: "none" | "primary" | "revised" | "superseded";
}

export interface FilingsResponse {
  company: string;
  filings: Filing[];
}

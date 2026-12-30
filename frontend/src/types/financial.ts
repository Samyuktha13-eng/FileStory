export interface FinancialPeriod {
  financial_year: string;
  revenue_inr_lakh: number | null;
  profit_inr_lakh: number | null;
  revenue_change_inr_lakh: number | null;
  revenue_growth_pct: number | null;
  profit_margin_pct: number | null;
  is_missing: boolean;
  filing_ids: string[];
  revision_history_ids: string[];
}

export interface FinancialAnalysisResponse {
  company: string;
  currency: string;
  unit: string;
  periods: FinancialPeriod[];
  profitable_years: string[];
  loss_making_years: string[];
  missing_financial_years: string[];
}

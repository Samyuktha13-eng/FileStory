export type ForecastType = "walk_forward_backtest" | "next_year_baseline";

export interface ForecastRunSummary {
  run_id: string;
  created_at: string;
  model_name: string;
  record_count: number;
}

export interface ForecastYearComparison {
  financial_year: string;
  forecast_type: ForecastType | null;
  is_missing: boolean;
  actual_revenue_inr_lakh: number | null;
  predicted_revenue_inr_lakh: number | null;
  revenue_difference_inr_lakh: number | null;
  revenue_percentage_error_pct: number | null;
  actual_profit_inr_lakh: number | null;
  predicted_profit_inr_lakh: number | null;
  profit_difference_inr_lakh: number | null;
  profit_percentage_error_pct: number | null;
  actual_filing_ids: string[];
  forecast_basis_filing_ids: string[];
}

export interface ForecastPerformanceResponse {
  company: string;
  currency: "INR";
  unit: "lakh";
  model_name: string;
  method: string;
  limitations: string[];
  selected_run_id: string | null;
  runs: ForecastRunSummary[];
  comparisons: ForecastYearComparison[];
  missing_financial_years: string[];
}

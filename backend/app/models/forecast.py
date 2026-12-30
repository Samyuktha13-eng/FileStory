from typing import Literal

from pydantic import BaseModel


class ForecastRunSummary(BaseModel):
    run_id: str
    created_at: str
    model_name: str
    record_count: int


class ForecastYearComparison(BaseModel):
    financial_year: str
    forecast_type: Literal["walk_forward_backtest", "next_year_baseline"] | None
    is_missing: bool
    actual_revenue_inr_lakh: float | None
    predicted_revenue_inr_lakh: float | None
    revenue_difference_inr_lakh: float | None
    revenue_percentage_error_pct: float | None
    actual_profit_inr_lakh: float | None
    predicted_profit_inr_lakh: float | None
    profit_difference_inr_lakh: float | None
    profit_percentage_error_pct: float | None
    actual_filing_ids: list[str]
    forecast_basis_filing_ids: list[str]


class ForecastPerformanceResponse(BaseModel):
    company: str
    currency: Literal["INR"] = "INR"
    unit: Literal["lakh"] = "lakh"
    model_name: str
    method: str
    limitations: list[str]
    selected_run_id: str | None
    runs: list[ForecastRunSummary]
    comparisons: list[ForecastYearComparison]
    missing_financial_years: list[str]

from pydantic import BaseModel


class FinancialPeriod(BaseModel):
    financial_year: str
    revenue_inr_lakh: float | None
    profit_inr_lakh: float | None
    revenue_change_inr_lakh: float | None
    revenue_growth_pct: float | None
    profit_margin_pct: float | None
    is_missing: bool
    filing_ids: list[str]
    revision_history_ids: list[str]


class FinancialAnalysisResponse(BaseModel):
    company: str
    currency: str = "INR"
    unit: str = "lakh"
    periods: list[FinancialPeriod]
    profitable_years: list[str]
    loss_making_years: list[str]
    missing_financial_years: list[str]

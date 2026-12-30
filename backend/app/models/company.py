from pydantic import BaseModel


class CompanyResponse(BaseModel):
    company: str
    note: str | None
    is_fictional: bool
    incorporation_date: str | None
    original_filing_count: int
    duplicate_filing_count: int
    revised_filing_count: int
    financial_year_count: int
    missing_financial_years: list[str]

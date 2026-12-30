import re

from app.models.financial import FinancialAnalysisResponse, FinancialPeriod
from app.models.filing import NormalizedFiling

_FINANCIAL_YEAR_PATTERN = re.compile(r"^(\d{4})-(\d{2}|\d{4})$")


def _financial_year_start(year: str) -> int:
    match = _FINANCIAL_YEAR_PATTERN.fullmatch(year)
    if match is None:
        raise ValueError(f"Unsupported financial year format: {year!r}")
    start_year = int(match.group(1))
    end_year = int(match.group(2))
    if end_year < 100:
        end_year += (start_year // 100) * 100
        if end_year < start_year:
            end_year += 100
    if end_year != start_year + 1:
        raise ValueError(f"Financial year must cover consecutive years: {year!r}")
    return start_year


def _round(value: float | None) -> float | None:
    return round(value, 8) if value is not None else None


def analyze_financials(
    company: str, filings: list[NormalizedFiling]
) -> FinancialAnalysisResponse:
    """Analyze one primary, non-duplicate accounts filing per financial year."""
    primary_by_year: dict[str, NormalizedFiling] = {}
    for filing in filings:
        if (
            filing.form.casefold() == "accounts"
            and filing.financial_year
            and not filing.is_duplicate
            and filing.is_primary_financial is True
        ):
            previous = primary_by_year.get(filing.financial_year)
            if previous is not None:
                raise ValueError(
                    f"Multiple primary accounts filings for {filing.financial_year}."
                )
            primary_by_year[filing.financial_year] = filing

    if not primary_by_year:
        return FinancialAnalysisResponse(company=company, periods=[], profitable_years=[], loss_making_years=[], missing_financial_years=[])

    sorted_years = sorted(primary_by_year, key=_financial_year_start)
    first_year = _financial_year_start(sorted_years[0])
    last_year = _financial_year_start(sorted_years[-1])
    year_by_start = {_financial_year_start(year): year for year in primary_by_year}
    periods: list[FinancialPeriod] = []

    for year_start in range(first_year, last_year + 1):
        year = year_by_start.get(year_start)
        filing = primary_by_year.get(year) if year is not None else None
        financials = filing.financials if filing is not None else None
        revenue = financials.revenue_inr_lakh if financials is not None else None
        profit = financials.profit_inr_lakh if financials is not None else None

        prior_year = year_by_start.get(year_start - 1)
        prior_filing = primary_by_year.get(prior_year) if prior_year else None
        prior_financials = prior_filing.financials if prior_filing is not None else None
        prior_revenue = (
            prior_financials.revenue_inr_lakh if prior_financials is not None else None
        )
        revenue_change = revenue - prior_revenue if revenue is not None and prior_revenue is not None else None
        revenue_growth = (
            revenue_change / prior_revenue * 100
            if revenue_change is not None and prior_revenue is not None and prior_revenue > 0
            else None
        )
        margin = profit / revenue * 100 if profit is not None and revenue not in (None, 0) else None
        revision_history = [
            item.id
            for item in filings
            if item.form.casefold() == "accounts"
            and item.financial_year == year
            and not item.is_duplicate
            and item.record_index != (filing.record_index if filing else None)
        ]

        periods.append(
            FinancialPeriod(
                financial_year=year or f"{year_start}-{(year_start + 1) % 100:02d}",
                revenue_inr_lakh=_round(revenue),
                profit_inr_lakh=_round(profit),
                revenue_change_inr_lakh=_round(revenue_change),
                revenue_growth_pct=_round(revenue_growth),
                profit_margin_pct=_round(margin),
                is_missing=filing is None,
                filing_ids=[filing.id] if filing is not None else [],
                revision_history_ids=revision_history,
            )
        )

    return FinancialAnalysisResponse(
        company=company,
        periods=periods,
        profitable_years=[
            period.financial_year
            for period in periods
            if period.profit_inr_lakh is not None and period.profit_inr_lakh > 0
        ],
        loss_making_years=[
            period.financial_year
            for period in periods
            if period.profit_inr_lakh is not None and period.profit_inr_lakh < 0
        ],
        missing_financial_years=[
            period.financial_year for period in periods if period.is_missing
        ],
    )

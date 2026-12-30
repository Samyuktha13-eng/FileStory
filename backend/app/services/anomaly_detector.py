from collections import defaultdict

from app.models.anomaly import Anomaly
from app.models.financial import FinancialAnalysisResponse
from app.models.filing import NormalizedFiling


def detect_anomalies(
    filings: list[NormalizedFiling],
    financials: FinancialAnalysisResponse,
    movement_threshold_pct: float = 50,
    profit_threshold_pct: float = 100,
) -> list[Anomaly]:
    """Report rule-based data quality and year-over-year observations."""
    anomalies: list[Anomaly] = []
    periods = financials.periods

    for index, period in enumerate(periods):
        if period.is_missing:
            surrounding_filing_ids = []
            if index > 0:
                surrounding_filing_ids.extend(periods[index - 1].filing_ids)
            if index + 1 < len(periods):
                surrounding_filing_ids.extend(periods[index + 1].filing_ids)
            anomalies.append(
                Anomaly(
                    category="missing_financial_year",
                    severity="warning",
                    financial_year=period.financial_year,
                    message=f"No accounts filing is present for FY {period.financial_year}.",
                    explanation=(
                        "No accounts filing is present for this year. Adjacent-year filing IDs "
                        "are included only as context; no financial values have been imputed."
                    ),
                    filing_ids=surrounding_filing_ids,
                )
            )
            continue

        if index == 0:
            continue
        previous = periods[index - 1]
        if previous.is_missing:
            continue

        if period.revenue_growth_pct is not None and abs(period.revenue_growth_pct) >= movement_threshold_pct:
            direction = "increased" if period.revenue_growth_pct > 0 else "decreased"
            anomalies.append(
                Anomaly(
                    category="revenue_movement",
                    severity="warning",
                    financial_year=period.financial_year,
                    message=(
                        f"Revenue {direction} by {abs(period.revenue_growth_pct):.1f}% "
                        f"from FY {previous.financial_year} to FY {period.financial_year}."
                    ),
                    explanation=(
                        f"The absolute year-on-year revenue change is at least "
                        f"{movement_threshold_pct:.0f}%. The records do not establish a cause."
                    ),
                    filing_ids=previous.filing_ids + period.filing_ids,
                )
            )

        prior_profit = previous.profit_inr_lakh
        if period.profit_inr_lakh is None or prior_profit is None or prior_profit == 0:
            continue
        profit_change_pct = (
            (period.profit_inr_lakh - prior_profit) / abs(prior_profit) * 100
        )
        if abs(profit_change_pct) >= profit_threshold_pct:
            anomalies.append(
                Anomaly(
                    category="profit_movement",
                    severity="warning",
                    financial_year=period.financial_year,
                    message=(
                        f"Profit changed by {profit_change_pct:+.1f}% from FY "
                        f"{previous.financial_year} to FY {period.financial_year}."
                    ),
                    explanation=(
                        "The percentage change uses the absolute prior-year profit as its "
                        f"base and exceeds the {profit_threshold_pct:.0f}% rule threshold. "
                        "The records do not establish a cause."
                    ),
                    filing_ids=previous.filing_ids + period.filing_ids,
                )
            )

    for filing in filings:
        if filing.is_duplicate:
            anomalies.append(
                Anomaly(
                    category="duplicate_filing",
                    severity="warning",
                    financial_year=filing.financial_year,
                    message=(
                        f"Filing {filing.id} at source record {filing.record_index} "
                        "duplicates an earlier filing."
                    ),
                    explanation=(
                        "Both source records are retained for audit; only the first occurrence "
                        "is eligible for financial analysis."
                    ),
                    filing_ids=[filing.id],
                    record_indexes=[
                        filing.duplicate_of_record_index or filing.record_index,
                        filing.record_index,
                    ],
                )
            )

    loan_events: dict[str, list[NormalizedFiling]] = defaultdict(list)
    for filing in filings:
        if filing.form.casefold() in {"loan registered", "loan repaid"}:
            lender = filing.original_record.get("lender")
            if isinstance(lender, str) and lender.strip():
                loan_events[lender.strip().casefold()].append(filing)

    for lender_filings in loan_events.values():
        registrations = [
            filing for filing in lender_filings if filing.form.casefold() == "loan registered"
        ]
        repayments = [
            filing for filing in lender_filings if filing.form.casefold() == "loan repaid"
        ]
        for repayment in repayments:
            earlier_registrations = [
                registration
                for registration in registrations
                if repayment.filed_date < registration.filed_date
            ]
            if not earlier_registrations:
                continue
            registration = min(earlier_registrations, key=lambda item: item.filed_date)
            anomalies.append(
                Anomaly(
                    category="chronology_inconsistency",
                    severity="warning",
                    message=(
                        f"Loan repayment filing {repayment.id} predates registration filing "
                        f"{registration.id} for the same lender."
                    ),
                    explanation=(
                        "This filing chronology is inconsistent. It does not establish that "
                        "the underlying transaction is invalid."
                    ),
                    filing_ids=[repayment.id, registration.id],
                    record_indexes=[repayment.record_index, registration.record_index],
                )
            )

    return anomalies

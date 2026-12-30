import math
import re
from typing import Any

from app.models.anomaly import Anomaly
from app.models.chat import QuestionCategory
from app.models.filing import NormalizedFiling
from app.models.timeline import TimelineEvent
from app.services.company_pipeline import ProcessedCompanyData

_FINANCIAL_YEAR_PATTERN = re.compile(
    r"(?<!\d)(20\d{2})\s*[-/]\s*(\d{2}|20\d{2})(?!\d)"
)
_FINANCIAL_YEAR_RANGE_PATTERN = re.compile(
    r"\bfrom\b.*\bto\b|\bbetween\b.*\band\b|\bthrough\b|\buntil\b",
    re.IGNORECASE | re.DOTALL,
)
_FILING_ID_PATTERN = re.compile(r"\bS\d+\b", re.IGNORECASE)
_FINANCIAL_TERMS = re.compile(
    r"\b(revenue|turnover|profit|loss(?:es)?|margin|financial|strongest|profitable|"
    r"growth|decline|declined|decreased|increased|financial year)\b"
)
_DATA_QUALITY_TERMS = re.compile(
    r"\b(anomal(?:y|ies)|unusual|duplicate|revised|missing|data quality|"
    r"filing quality|inconsisten(?:cy|t))\b"
)
_TIMELINE_TERMS = re.compile(
    r"\b(timeline|incorporat(?:ion|ed)|directors?|loans?|repayments?|share allotments?|"
    r"shareholder|filing event|chronolog)\b"
)
_RISK_TERMS = re.compile(r"\b(risks?|improv(?:e|ement)|suggest|strategy|strategic)\b")
_SIMULATION_TERMS = re.compile(
    r"\b(what[\s-]?if|simulation|scenario|projection|projected|assumption|forecast)\b"
)


def classify_question(question: str) -> QuestionCategory:
    normalized = question.casefold()
    if _SIMULATION_TERMS.search(normalized):
        return "simulation"
    if _RISK_TERMS.search(normalized):
        return "risks"
    if _DATA_QUALITY_TERMS.search(normalized):
        return "data_quality"
    if _FINANCIAL_TERMS.search(normalized):
        return "financials"
    if _TIMELINE_TERMS.search(normalized) or "journey" in normalized:
        return "timeline"
    if re.search(r"\b(company|business|who|when|where)\b", normalized):
        return "company"
    return "unsupported"


def _mentioned_years(question: str) -> set[str]:
    years: set[str] = set()
    for match in _FINANCIAL_YEAR_PATTERN.finditer(question):
        start = int(match.group(1))
        end = match.group(2)
        end_year = int(end) if len(end) == 4 else (start // 100) * 100 + int(end)
        if end_year < start:
            end_year += 100
        years.add(f"{start}-{end_year % 100:02d}")
    return years


def _selected_periods(
    data: ProcessedCompanyData,
    question: str,
    category: QuestionCategory,
) -> list[dict[str, Any]]:
    periods = data.financials.periods
    mentioned_years = _mentioned_years(question)
    if not mentioned_years:
        if category in {"financials", "risks", "data_quality", "simulation"}:
            selected = periods
        else:
            selected = []
    else:
        indexes = {
            index
            for index, period in enumerate(periods)
            if period.financial_year in mentioned_years
        }
        if indexes and _FINANCIAL_YEAR_RANGE_PATTERN.search(question):
            selected = periods[min(indexes) : max(indexes) + 1]
        else:
            related_indexes = {
                neighbor
                for index in indexes
                for neighbor in (index - 1, index, index + 1)
                if 0 <= neighbor < len(periods)
            }
            selected = [periods[index] for index in sorted(related_indexes)]

    return [
        {
            "financial_year": period.financial_year,
            "revenue_inr_lakh": period.revenue_inr_lakh,
            "profit_inr_lakh": period.profit_inr_lakh,
            "revenue_change_inr_lakh": period.revenue_change_inr_lakh,
            "revenue_growth_pct": period.revenue_growth_pct,
            "profit_margin_pct": period.profit_margin_pct,
            "is_missing": period.is_missing,
            "filing_ids": period.filing_ids,
            "revision_history_ids": period.revision_history_ids,
        }
        for period in selected
    ]


def _filing_facts(filing: NormalizedFiling) -> dict[str, Any]:
    original = filing.original_record
    public_fields = (
        "directors",
        "director",
        "lender",
        "amount_inr",
        "loan_amount_inr",
        "shares",
        "shareholders",
        "capital_inr",
        "note",
    )
    source_facts = {
        key: original[key]
        for key in public_fields
        if key in original
    }
    return {
        "filing_id": filing.id,
        "form": filing.form,
        "filed_date": filing.filed_date,
        "financial_year": filing.financial_year,
        "normalized_financials": (
            filing.financials.model_dump() if filing.financials is not None else None
        ),
        "duplicate": filing.is_duplicate,
        "revision_status": filing.revision_status,
        "source_facts": source_facts,
    }


def _financial_highlights(data: ProcessedCompanyData) -> dict[str, Any]:
    periods = [
        period for period in data.financials.periods if not period.is_missing
    ]
    revenue_periods = [
        period for period in periods if period.revenue_inr_lakh is not None
    ]
    profit_periods = [
        period for period in periods if period.profit_inr_lakh is not None
    ]
    highest_revenue = max(
        revenue_periods,
        key=lambda period: (
            period.revenue_inr_lakh
            if period.revenue_inr_lakh is not None
            else -math.inf
        ),
        default=None,
    )
    highest_profit = max(
        profit_periods,
        key=lambda period: (
            period.profit_inr_lakh
            if period.profit_inr_lakh is not None
            else -math.inf
        ),
        default=None,
    )
    return {
        "highest_reported_revenue_year": (
            highest_revenue.financial_year if highest_revenue else None
        ),
        "highest_reported_profit_year": (
            highest_profit.financial_year if highest_profit else None
        ),
    }


def retrieve_company_information(
    data: ProcessedCompanyData,
    question: str,
    category: QuestionCategory,
) -> tuple[dict[str, Any], list[str]]:
    selected_periods = _selected_periods(data, question, category)
    mentioned_years = _mentioned_years(question)
    selected_ids = {
        filing_id
        for period in selected_periods
        for filing_id in period["filing_ids"] + period["revision_history_ids"]
    }
    if category == "data_quality":
        selected_ids.update(
            filing.id
            for filing in data.filings
            if filing.is_duplicate
            or filing.is_revised
            or filing.revision_status == "superseded"
        )

    financial_anomaly_categories = {
        "revenue_movement",
        "profit_movement",
        "missing_financial_year",
    }

    def is_relevant_anomaly(anomaly: Anomaly) -> bool:
        if category in {"data_quality", "risks"}:
            return True
        if category in {"financials", "simulation"}:
            if anomaly.category not in financial_anomaly_categories:
                return False
            return (
                not mentioned_years
                or anomaly.financial_year is None
                or anomaly.financial_year in mentioned_years
            )
        if mentioned_years and anomaly.financial_year is not None:
            return anomaly.financial_year in mentioned_years
        return any(filing_id in selected_ids for filing_id in anomaly.filing_ids)

    selected_anomalies = [
        anomaly for anomaly in data.anomalies if is_relevant_anomaly(anomaly)
    ]
    selected_ids.update(
        filing_id
        for anomaly in selected_anomalies
        for filing_id in anomaly.filing_ids
    )

    include_timeline = category in {"company", "timeline", "risks"}
    unique_timeline: dict[
        tuple[str, str, str, str | None], TimelineEvent
    ] = {}
    for event in data.timeline:
        key = (
            event.filing_id,
            event.filed_date,
            event.form,
            event.financial_year,
        )
        unique_timeline.setdefault(key, event)
    selected_timeline = [
        event
        for event in unique_timeline.values()
        if include_timeline
        or event.filing_id in selected_ids
        or event.financial_year in mentioned_years
    ]
    selected_ids.update(event.filing_id for event in selected_timeline)
    selected_ids.update(
        filing_id.upper() for filing_id in _FILING_ID_PATTERN.findall(question)
    )

    selected_filings = [
        filing
        for filing in data.filings
        if filing.id in selected_ids
        and (category == "data_quality" or not filing.is_duplicate)
    ]
    selected_ids = {filing.id for filing in selected_filings}

    note = data.source.note
    incorporation = next(
        (
            filing
            for filing in data.filings
            if filing.form.casefold() == "incorporation"
        ),
        None,
    )
    periods_by_year = {
        period.financial_year: (index, period)
        for index, period in enumerate(data.financials.periods)
    }
    anomaly_context = []
    for anomaly in selected_anomalies:
        item = anomaly.model_dump()
        position = periods_by_year.get(anomaly.financial_year or "")
        period = position[1] if position else None
        previous = (
            data.financials.periods[position[0] - 1]
            if position is not None and position[0] > 0
            else None
        )
        item["profit_sign_change"] = bool(
            anomaly.category == "profit_movement"
            and period is not None
            and previous is not None
            and period.profit_inr_lakh is not None
            and previous.profit_inr_lakh is not None
            and period.profit_inr_lakh * previous.profit_inr_lakh < 0
        )
        anomaly_context.append(item)

    context = {
        "company": {
            "name": data.source.company,
            "fictional_demonstration_data": bool(
                note
                and (
                    "fictional" in note.casefold()
                    or "made up" in note.casefold()
                )
            ),
            "dataset_note": note,
            "incorporation_date": incorporation.filed_date if incorporation else None,
            "original_filing_count": len(data.filings),
            "duplicate_filing_count": sum(
                filing.is_duplicate for filing in data.filings
            ),
            "revised_filing_count": sum(
                filing.is_revised for filing in data.filings
            ),
        },
        "financial_summary": {
            "currency": data.financials.currency,
            "unit": data.financials.unit,
            "profitable_years": data.financials.profitable_years,
            "loss_making_years": data.financials.loss_making_years,
            "missing_financial_years": data.financials.missing_financial_years,
            "financial_highlights": _financial_highlights(data),
            "periods": selected_periods,
        },
        "data_quality_findings": anomaly_context,
        "timeline_events": [
            {
                "filed_date": event.filed_date,
                "filing_id": event.filing_id,
                "form": event.form,
                "financial_year": event.financial_year,
                "title": event.title,
                "description": event.description,
            }
            for event in selected_timeline
        ],
        "filing_records": [_filing_facts(filing) for filing in selected_filings],
        "allowed_filing_ids": sorted(selected_ids),
    }
    return context, sorted(selected_ids)


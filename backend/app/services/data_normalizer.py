from datetime import date, datetime
from decimal import Decimal, InvalidOperation
from typing import Any

from app.models.filing import NormalizedFiling, NormalizedFinancials

_UNIT_TO_LAKH = {
    "rupee": Decimal("0.00001"),
    "rupees": Decimal("0.00001"),
    "inr": Decimal("0.00001"),
    "rs": Decimal("0.00001"),
    "rs.": Decimal("0.00001"),
    "lakh": Decimal("1"),
    "lakhs": Decimal("1"),
    "crore": Decimal("100"),
    "crores": Decimal("100"),
}


def normalize_date(value: str) -> str:
    """Return a filing date as ISO YYYY-MM-DD, rejecting unrecognized formats."""
    try:
        parsed = date.fromisoformat(value)
    except ValueError:
        try:
            parsed = datetime.strptime(value, "%d/%m/%Y").date()
        except ValueError as error:
            raise ValueError(f"Unsupported filing date: {value!r}") from error
    return parsed.isoformat()


def _as_decimal(value: Any, field_name: str) -> Decimal | None:
    if value is None:
        return None
    if isinstance(value, bool):
        raise ValueError(f"{field_name} must be a numeric amount.")
    try:
        amount = Decimal(str(value))
    except (InvalidOperation, ValueError) as error:
        raise ValueError(f"{field_name} must be a numeric amount.") from error
    if not amount.is_finite():
        raise ValueError(f"{field_name} must be finite.")
    return amount


def _to_inr_lakh(value: Any, unit: Any, field_name: str) -> float | None:
    amount = _as_decimal(value, field_name)
    if amount is None:
        return None
    if not isinstance(unit, str):
        raise ValueError(f"A supported unit is required to normalize {field_name}.")
    multiplier = _UNIT_TO_LAKH.get(unit.strip().casefold())
    if multiplier is None:
        raise ValueError(f"Unsupported financial unit: {unit!r}")
    return float(amount * multiplier)


def normalize_filing(record: dict[str, Any], record_index: int) -> NormalizedFiling:
    """Create an analysis-ready filing without altering its original record."""
    filed_date = normalize_date(record["filed"])
    financials = None

    if "revenue" in record or "profit" in record:
        unit = record.get("unit")
        financials = NormalizedFinancials(
            unit_original=unit,
            revenue_original=record.get("revenue"),
            profit_original=record.get("profit"),
            revenue_inr_lakh=_to_inr_lakh(record.get("revenue"), unit, "revenue"),
            profit_inr_lakh=_to_inr_lakh(record.get("profit"), unit, "profit"),
        )

    return NormalizedFiling(
        id=record["id"],
        form=record["form"],
        filed_date=filed_date,
        financial_year=record.get("financial_year"),
        original_record=dict(record),
        financials=financials,
        record_index=record_index,
    )


def normalize_filings(records: list[dict[str, Any]]) -> list[NormalizedFiling]:
    return [normalize_filing(record, index) for index, record in enumerate(records, start=1)]

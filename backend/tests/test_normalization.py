import pytest

from app.services.data_loader import load_original_filings
from app.services.data_normalizer import normalize_date, normalize_filings


def test_actual_dataset_dates_and_units_are_normalized_without_mutating_source() -> None:
    dataset = load_original_filings()
    source_before = [dict(record) for record in dataset.filings]
    normalized = normalize_filings(dataset.filings)

    first_s1081 = next(filing for filing in normalized if filing.record_index == 7)
    crores_account = next(filing for filing in normalized if filing.id == "S1204")
    rupees_account = next(filing for filing in normalized if filing.id == "S1014")

    assert first_s1081.filed_date == "2019-10-29"
    assert first_s1081.original_record["filed"] == "29/10/2019"
    assert first_s1081.financials is not None
    assert first_s1081.financials.revenue_inr_lakh == pytest.approx(214.7)
    assert rupees_account.financials is not None
    assert rupees_account.financials.revenue_inr_lakh == pytest.approx(18.4)
    assert rupees_account.financials.profit_inr_lakh == pytest.approx(-3.1)
    assert crores_account.financials is not None
    assert crores_account.financials.revenue_inr_lakh == pytest.approx(638)
    assert crores_account.financials.profit_inr_lakh == pytest.approx(54)
    assert dataset.filings == source_before


@pytest.mark.parametrize(
    ("value", "expected"),
    [("2016-07-11", "2016-07-11"), ("29/10/2019", "2019-10-29")],
)
def test_normalize_date_accepts_source_formats(value: str, expected: str) -> None:
    assert normalize_date(value) == expected


def test_normalize_date_rejects_unknown_formats() -> None:
    with pytest.raises(ValueError, match="Unsupported filing date"):
        normalize_date("2019/29/10")


def test_loader_rejects_invalid_dataset_structure(tmp_path) -> None:
    invalid_path = tmp_path / "invalid.json"
    invalid_path.write_text('{"company": "Missing filings"}', encoding="utf-8")

    with pytest.raises(ValueError):
        load_original_filings(invalid_path)

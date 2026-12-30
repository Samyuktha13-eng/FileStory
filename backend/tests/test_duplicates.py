from app.services.company_pipeline import load_processed_company_data
from app.services.data_loader import load_original_filings
from app.services.data_normalizer import normalize_filings
from app.services.duplicate_detector import detect_duplicates


def test_s1081_duplicate_is_marked_but_both_source_records_are_retained() -> None:
    dataset = load_original_filings()
    records = detect_duplicates(normalize_filings(dataset.filings))
    s1081_records = [filing for filing in records if filing.id == "S1081"]

    assert len(s1081_records) == 2
    assert [filing.is_duplicate for filing in s1081_records] == [False, True]
    assert s1081_records[1].duplicate_of_record_index == s1081_records[0].record_index
    assert s1081_records[0].original_record["filed"] == "29/10/2019"
    assert s1081_records[1].original_record["filed"] == "2019-10-29"


def test_duplicate_does_not_get_counted_as_a_second_primary_filing() -> None:
    data = load_processed_company_data()
    s1081_records = [filing for filing in data.filings if filing.id == "S1081"]

    assert len(s1081_records) == 2
    assert sum(filing.is_primary_financial is True for filing in s1081_records) == 1

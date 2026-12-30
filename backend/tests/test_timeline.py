from app.services.company_pipeline import load_processed_company_data


def test_timeline_is_chronological_and_preserves_every_source_event() -> None:
    data = load_processed_company_data()
    events = data.timeline

    assert len(events) == len(data.source.filings) == 19
    assert [event.filed_date for event in events] == sorted(
        event.filed_date for event in events
    )
    assert {event.filing_id for event in events} >= {
        "S1001",
        "S1014",
        "S1015",
        "S1077",
        "S1102",
        "S1130",
        "S1131",
        "S1190",
        "S1171",
    }
    repayment = next(event for event in events if event.filing_id == "S1190")
    registration = next(event for event in events if event.filing_id == "S1102")
    assert repayment.filed_date < registration.filed_date
    assert repayment.original_record["filed"] == "2019-06-30"


def test_timeline_retains_both_duplicate_and_revision_source_records() -> None:
    events = load_processed_company_data().timeline
    ids = [event.filing_id for event in events]

    assert ids.count("S1081") == 2
    assert "S1166" in ids
    assert "S1171" in ids

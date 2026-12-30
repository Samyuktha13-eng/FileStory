from app.services.company_pipeline import load_processed_company_data


def test_detects_revenue_drop_missing_year_duplicate_and_loan_chronology() -> None:
    data = load_processed_company_data()
    anomalies = data.anomalies

    revenue_drop = next(
        anomaly
        for anomaly in anomalies
        if anomaly.category == "revenue_movement"
        and anomaly.financial_year == "2023-24"
    )
    missing_year = next(
        anomaly
        for anomaly in anomalies
        if anomaly.category == "missing_financial_year"
    )
    duplicate = next(
        anomaly for anomaly in anomalies if anomaly.category == "duplicate_filing"
    )
    chronology = next(
        anomaly
        for anomaly in anomalies
        if anomaly.category == "chronology_inconsistency"
    )

    assert set(revenue_drop.filing_ids) == {"S1204", "S1239"}
    assert "do not establish a cause" in revenue_drop.explanation
    assert missing_year.financial_year == "2020-21"
    assert missing_year.filing_ids == ["S1129", "S1171"]
    assert duplicate.filing_ids == ["S1081"]
    assert duplicate.record_indexes == [7, 8]
    assert chronology.filing_ids == ["S1190", "S1102"]
    assert "does not establish that the underlying transaction is invalid" in chronology.explanation


def test_profit_movement_rule_is_reported_without_asserting_a_cause() -> None:
    anomalies = load_processed_company_data().anomalies
    profit_anomalies = [
        anomaly for anomaly in anomalies if anomaly.category == "profit_movement"
    ]

    assert profit_anomalies
    assert all("do not establish a cause" in anomaly.explanation for anomaly in profit_anomalies)

import pytest

from app.services.company_pipeline import load_processed_company_data


EXPECTED = {
    "2016-17": (18.4, -3.1),
    "2017-18": (96.4, 4.1),
    "2018-19": (214.7, 18.2),
    "2019-20": (198.3, -22.6),
    "2020-21": (None, None),
    "2021-22": (412.9, 29.8),
    "2022-23": (638, 54),
    "2023-24": (8.91, 0.77),
    "2024-25": (1124.6, 102.3),
}


def test_all_financial_periods_match_expected_normalized_values() -> None:
    analysis = load_processed_company_data().financials

    assert len(analysis.periods) == len(EXPECTED)
    for period in analysis.periods:
        revenue, profit = EXPECTED[period.financial_year]
        if revenue is None:
            assert period.revenue_inr_lakh is None
            assert period.profit_inr_lakh is None
            assert period.is_missing
        else:
            assert period.revenue_inr_lakh == pytest.approx(revenue)
            assert period.profit_inr_lakh == pytest.approx(profit)
            assert not period.is_missing


def test_yoy_revenue_metrics_margins_and_profitability_are_deterministic() -> None:
    analysis = load_processed_company_data().financials
    by_year = {period.financial_year: period for period in analysis.periods}

    assert by_year["2017-18"].revenue_change_inr_lakh == pytest.approx(78)
    assert by_year["2017-18"].revenue_growth_pct == pytest.approx(423.91304348)
    assert by_year["2017-18"].profit_margin_pct == pytest.approx(4.25311203)
    assert by_year["2021-22"].revenue_change_inr_lakh is None
    assert by_year["2021-22"].revenue_growth_pct is None
    assert by_year["2016-17"].financial_year in analysis.loss_making_years
    assert "2017-18" in analysis.profitable_years
    assert analysis.missing_financial_years == ["2020-21"]


def test_revision_primary_and_original_are_exposed_in_financial_history() -> None:
    period = next(
        period
        for period in load_processed_company_data().financials.periods
        if period.financial_year == "2021-22"
    )

    assert period.filing_ids == ["S1171"]
    assert period.revision_history_ids == ["S1166"]
    assert period.revenue_inr_lakh == pytest.approx(412.9)
    assert period.profit_inr_lakh == pytest.approx(29.8)

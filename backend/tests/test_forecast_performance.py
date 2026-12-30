from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.models.financial import FinancialAnalysisResponse, FinancialPeriod
from app.services.company_pipeline import load_processed_company_data
from app.services.forecast_service import (
    generate_forecast_snapshot,
    get_forecast_performance,
)


def _analysis(
    values: list[tuple[str, float | None, float | None, list[str]]],
) -> FinancialAnalysisResponse:
    periods = [
        FinancialPeriod(
            financial_year=year,
            revenue_inr_lakh=revenue,
            profit_inr_lakh=profit,
            revenue_change_inr_lakh=None,
            revenue_growth_pct=None,
            profit_margin_pct=None,
            is_missing=revenue is None and profit is None,
            filing_ids=filing_ids,
            revision_history_ids=[],
        )
        for year, revenue, profit, filing_ids in values
    ]
    return FinancialAnalysisResponse(
        company="Example Company",
        periods=periods,
        profitable_years=[],
        loss_making_years=[],
        missing_financial_years=[
            period.financial_year for period in periods if period.is_missing
        ],
    )


def _comparison(response, financial_year: str):
    return next(
        item for item in response.comparisons if item.financial_year == financial_year
    )


def test_actual_and_forecast_values_match_by_financial_year(tmp_path: Path) -> None:
    actuals = _analysis(
        [
            ("2022-23", 100.0, 10.0, ["F1"]),
            ("2023-24", 80.0, 8.0, ["F2"]),
        ]
    )

    response = generate_forecast_snapshot(actuals, tmp_path / "forecasts.sqlite3")
    comparison = _comparison(response, "2023-24")

    assert comparison.actual_revenue_inr_lakh == 80
    assert comparison.predicted_revenue_inr_lakh == 100
    assert comparison.actual_profit_inr_lakh == 8
    assert comparison.predicted_profit_inr_lakh == 10
    assert comparison.actual_filing_ids == ["F2"]
    assert comparison.forecast_basis_filing_ids == ["F1"]


def test_differences_and_percentage_errors_use_required_formulas(
    tmp_path: Path,
) -> None:
    actuals = _analysis(
        [
            ("2021-22", 100.0, -10.0, ["F1"]),
            ("2022-23", 80.0, -20.0, ["F2"]),
        ]
    )

    response = generate_forecast_snapshot(actuals, tmp_path / "forecasts.sqlite3")
    comparison = _comparison(response, "2022-23")

    assert comparison.revenue_difference_inr_lakh == -20
    assert comparison.revenue_percentage_error_pct == 25
    assert comparison.profit_difference_inr_lakh == -10
    assert comparison.profit_percentage_error_pct == 50


def test_missing_actuals_remain_null_and_missing_year_is_not_zero(
    tmp_path: Path,
) -> None:
    actuals = _analysis(
        [
            ("2019-20", 198.3, -22.6, ["F1"]),
            ("2020-21", None, None, []),
            ("2021-22", 412.9, 29.8, ["F2"]),
        ]
    )

    response = generate_forecast_snapshot(actuals, tmp_path / "forecasts.sqlite3")
    missing = _comparison(response, "2020-21")
    year_after_gap = _comparison(response, "2021-22")

    assert response.missing_financial_years == ["2020-21"]
    assert missing.is_missing
    assert missing.actual_revenue_inr_lakh is None
    assert missing.actual_profit_inr_lakh is None
    assert missing.predicted_revenue_inr_lakh == pytest.approx(198.3)
    assert missing.revenue_difference_inr_lakh is None
    assert missing.revenue_percentage_error_pct is None
    assert year_after_gap.predicted_revenue_inr_lakh is None
    assert year_after_gap.predicted_profit_inr_lakh is None


def test_zero_actual_has_difference_but_no_percentage_error(
    tmp_path: Path,
) -> None:
    actuals = _analysis(
        [
            ("2022-23", 100.0, 10.0, ["F1"]),
            ("2023-24", 0.0, 0.0, ["F2"]),
        ]
    )

    response = generate_forecast_snapshot(actuals, tmp_path / "forecasts.sqlite3")
    comparison = _comparison(response, "2023-24")

    assert comparison.revenue_difference_inr_lakh == -100
    assert comparison.revenue_percentage_error_pct is None
    assert comparison.profit_difference_inr_lakh == -10
    assert comparison.profit_percentage_error_pct is None


def test_walk_forward_predictions_only_use_prior_year_actuals(
    tmp_path: Path,
) -> None:
    earlier_actuals = _analysis(
        [
            ("2020-21", 100.0, 10.0, ["F1"]),
            ("2021-22", 120.0, 12.0, ["F2"]),
            ("2022-23", 500.0, 50.0, ["F3"]),
        ]
    )
    response = generate_forecast_snapshot(
        earlier_actuals, tmp_path / "forecasts.sqlite3"
    )

    assert _comparison(response, "2021-22").predicted_revenue_inr_lakh == 100
    assert _comparison(response, "2022-23").predicted_revenue_inr_lakh == 120
    assert _comparison(response, "2022-23").predicted_profit_inr_lakh == 12
    assert _comparison(response, "2023-24").predicted_revenue_inr_lakh == 500


def test_new_actual_matches_archived_forecast_without_overwriting_it(
    tmp_path: Path,
) -> None:
    database_path = tmp_path / "forecasts.sqlite3"
    original_actuals = _analysis([("2022-23", 100.0, 10.0, ["F1"])])
    original_run = generate_forecast_snapshot(original_actuals, database_path)
    archived_forecast = _comparison(original_run, "2023-24")

    with_new_filing = _analysis(
        [
            ("2022-23", 100.0, 10.0, ["F1"]),
            ("2023-24", 125.0, 12.0, ["F2"]),
        ]
    )
    updated = get_forecast_performance(
        with_new_filing,
        original_run.selected_run_id,
        database_path,
    )
    matched = _comparison(updated, "2023-24")

    assert matched.actual_revenue_inr_lakh == 125
    assert matched.predicted_revenue_inr_lakh == archived_forecast.predicted_revenue_inr_lakh
    assert matched.revenue_difference_inr_lakh == 25
    assert matched.revenue_percentage_error_pct == 20
    assert updated.runs[0].created_at == original_run.runs[0].created_at
    assert updated.runs[0].model_name == original_run.runs[0].model_name


def test_generating_again_appends_a_snapshot_instead_of_replacing_history(
    tmp_path: Path,
) -> None:
    database_path = tmp_path / "forecasts.sqlite3"
    first = generate_forecast_snapshot(
        _analysis([("2022-23", 100.0, 10.0, ["F1"])]),
        database_path,
    )
    second = generate_forecast_snapshot(
        _analysis(
            [
                ("2022-23", 100.0, 10.0, ["F1"]),
                ("2023-24", 150.0, 15.0, ["F2"]),
            ]
        ),
        database_path,
    )

    archived = get_forecast_performance(
        _analysis([("2022-23", 100.0, 10.0, ["F1"])]),
        first.selected_run_id,
        database_path,
    )

    assert len(second.runs) == 2
    assert _comparison(archived, "2023-24").predicted_revenue_inr_lakh == 100
    assert _comparison(second, "2024-25").predicted_revenue_inr_lakh == 150


def test_supplied_dataset_produces_explicitly_labeled_baseline(
    tmp_path: Path,
) -> None:
    response = generate_forecast_snapshot(
        load_processed_company_data().financials,
        tmp_path / "forecasts.sqlite3",
    )

    next_year = _comparison(response, "2025-26")
    missing_year = _comparison(response, "2020-21")

    assert response.model_name == "naive_last_observation_v1"
    assert "not a trained ML model" in response.limitations[0]
    assert next_year.forecast_type == "next_year_baseline"
    assert next_year.predicted_revenue_inr_lakh == pytest.approx(1124.6)
    assert next_year.predicted_profit_inr_lakh == pytest.approx(102.3)
    assert missing_year.actual_revenue_inr_lakh is None
    assert missing_year.predicted_revenue_inr_lakh == pytest.approx(198.3)


def test_forecast_api_generates_and_reads_saved_snapshots(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    database_path = tmp_path / "api-forecasts.sqlite3"
    monkeypatch.setattr(
        "app.api.routes.forecast.get_forecast_database_path",
        lambda: database_path,
    )
    monkeypatch.setattr(
        "app.api.routes.forecast.get_forecast_database_url",
        lambda: None,
    )
    client = TestClient(app)

    generated = client.post("/api/forecast-performance/generate")

    assert generated.status_code == 201
    generated_body = generated.json()
    run_id = generated_body["selected_run_id"]
    assert run_id
    assert generated_body["model_name"] == "naive_last_observation_v1"

    loaded = client.get("/api/forecast-performance", params={"run_id": run_id})

    assert loaded.status_code == 200
    assert loaded.json()["selected_run_id"] == run_id
    assert loaded.json()["comparisons"][-1]["financial_year"] == "2025-26"


def test_unknown_forecast_run_returns_not_found(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    monkeypatch.setattr(
        "app.api.routes.forecast.get_forecast_database_path",
        lambda: tmp_path / "api-forecasts.sqlite3",
    )
    monkeypatch.setattr(
        "app.api.routes.forecast.get_forecast_database_url",
        lambda: None,
    )

    response = TestClient(app).get(
        "/api/forecast-performance",
        params={"run_id": "unknown-run"},
    )

    assert response.status_code == 404


def test_invalid_database_url_returns_safe_service_unavailable(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(
        "app.api.routes.forecast.get_forecast_database_url",
        lambda: "not-a-postgresql-url",
    )

    response = TestClient(app).get("/api/forecast-performance")

    assert response.status_code == 503
    assert response.json()["detail"] == (
        "DATABASE_URL must be a valid PostgreSQL connection URL."
    )

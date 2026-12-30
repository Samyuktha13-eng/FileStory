import json
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from uuid import uuid4

from app.models.financial import FinancialAnalysisResponse, FinancialPeriod
from app.models.forecast import (
    ForecastPerformanceResponse,
    ForecastRunSummary,
    ForecastYearComparison,
)
from app.services.forecast_database import (
    ForecastDatabase,
    create_forecast_database,
    get_forecast_database_path,
    get_forecast_database_url,
)

MODEL_NAME = "naive_last_observation_v1"
METHOD = (
    "For each metric, the forecast copies the immediately preceding "
    "financial year's available actual value. Backtest predictions use "
    "only prior-year information; no model is trained."
)
LIMITATIONS = [
    "This is an exploratory naïve baseline, not a trained ML model or a reliable forecast.",
    "The available history is small and volatile; these values and backtest errors are not evidence of dependable predictive accuracy.",
    "Walk-forward predictions use only the immediately preceding financial year's available actual value. If that prior year is missing, no value is forecast.",
    "This baseline is separate from the What-If Simulator and does not use its scenarios or assumptions.",
]
_FINANCIAL_YEAR_PATTERN = re.compile(r"^(\d{4})-(\d{2}|\d{4})$")


class ForecastUnavailableError(ValueError):
    pass


class ForecastRunNotFoundError(ValueError):
    pass


def _financial_year_start(financial_year: str) -> int:
    match = _FINANCIAL_YEAR_PATTERN.fullmatch(financial_year)
    if match is None:
        raise ValueError(f"Unsupported financial year format: {financial_year!r}")
    return int(match.group(1))


def _next_financial_year(financial_year: str) -> str:
    start_year = _financial_year_start(financial_year) + 1
    return f"{start_year}-{(start_year + 1) % 100:02d}"


def _round(value: float | None) -> float | None:
    return round(value, 8) if value is not None else None


def _difference(actual: float | None, predicted: float | None) -> float | None:
    if actual is None or predicted is None:
        return None
    return _round(actual - predicted)


def _percentage_error(actual: float | None, predicted: float | None) -> float | None:
    if actual is None or predicted is None or actual == 0:
        return None
    return _round(abs(actual - predicted) / abs(actual) * 100)


def _create_schema(database: ForecastDatabase, connection: Any) -> None:
    database.execute(
        connection,
        """
        CREATE TABLE IF NOT EXISTS forecast_runs (
            run_id TEXT PRIMARY KEY,
            created_at TEXT NOT NULL,
            model_name TEXT NOT NULL
        )
        """,
    )
    database.execute(
        connection,
        """
        CREATE TABLE IF NOT EXISTS forecast_values (
            run_id TEXT NOT NULL REFERENCES forecast_runs(run_id),
            financial_year TEXT NOT NULL,
            forecast_type TEXT NOT NULL,
            predicted_revenue_inr_lakh DOUBLE PRECISION,
            predicted_profit_inr_lakh DOUBLE PRECISION,
            basis_filing_ids TEXT NOT NULL,
            PRIMARY KEY (run_id, financial_year)
        )
        """,
    )


def _initialize_database(database: ForecastDatabase) -> None:
    with database.connection() as connection:
        _create_schema(database, connection)


def _list_runs(database: ForecastDatabase) -> list[ForecastRunSummary]:
    with database.connection() as connection:
        _create_schema(database, connection)
        rows = database.execute(
            connection,
            """
            SELECT runs.run_id, runs.created_at, runs.model_name,
                   COUNT(values_row.financial_year) AS record_count
            FROM forecast_runs AS runs
            LEFT JOIN forecast_values AS values_row ON values_row.run_id = runs.run_id
            GROUP BY runs.run_id
            ORDER BY runs.created_at DESC, runs.run_id DESC
            """,
        ).fetchall()
    return [
        ForecastRunSummary(
            run_id=row["run_id"],
            created_at=row["created_at"],
            model_name=row["model_name"],
            record_count=row["record_count"],
        )
        for row in rows
    ]


def _load_run_values(database: ForecastDatabase, run_id: str) -> dict[str, Any]:
    with database.connection() as connection:
        rows = database.execute(
            connection,
            """
            SELECT financial_year, forecast_type, predicted_revenue_inr_lakh,
                   predicted_profit_inr_lakh, basis_filing_ids
            FROM forecast_values
            WHERE run_id = %s
            """,
            (run_id,),
        ).fetchall()
    return {row["financial_year"]: row for row in rows}


def _build_walk_forward_records(
    periods: list[FinancialPeriod],
) -> list[dict[str, object]]:
    records: list[dict[str, object]] = []
    for index in range(1, len(periods)):
        previous = periods[index - 1]
        current = periods[index]
        if _financial_year_start(current.financial_year) != (
            _financial_year_start(previous.financial_year) + 1
        ):
            continue
        revenue = previous.revenue_inr_lakh
        profit = previous.profit_inr_lakh
        if revenue is None and profit is None:
            continue
        records.append(
            {
                "financial_year": current.financial_year,
                "forecast_type": "walk_forward_backtest",
                "predicted_revenue_inr_lakh": revenue,
                "predicted_profit_inr_lakh": profit,
                "basis_filing_ids": previous.filing_ids,
            }
        )
    return records


def _store_run(
    database: ForecastDatabase,
    run_id: str,
    created_at: str,
    records: list[dict[str, object]],
) -> None:
    with database.connection() as connection:
        _create_schema(database, connection)
        database.execute(
            connection,
            "INSERT INTO forecast_runs (run_id, created_at, model_name) VALUES (%s, %s, %s)",
            (run_id, created_at, MODEL_NAME),
        )
        database.execute(
            connection,
            """
            INSERT INTO forecast_values (
                run_id, financial_year, forecast_type,
                predicted_revenue_inr_lakh, predicted_profit_inr_lakh,
                basis_filing_ids
            ) VALUES (%s, %s, %s, %s, %s, %s)
            """,
            [
                (
                    run_id,
                    record["financial_year"],
                    record["forecast_type"],
                    record["predicted_revenue_inr_lakh"],
                    record["predicted_profit_inr_lakh"],
                    json.dumps(record["basis_filing_ids"]),
                )
                for record in records
            ],
            many=True,
        )


def generate_forecast_snapshot(
    financials: FinancialAnalysisResponse,
    database_path: Path | None = None,
    database_url: str | None = None,
) -> ForecastPerformanceResponse:
    periods = financials.periods
    if not periods:
        raise ForecastUnavailableError(
            "No financial periods are available to create a baseline forecast."
        )

    latest = periods[-1]
    if latest.revenue_inr_lakh is None and latest.profit_inr_lakh is None:
        raise ForecastUnavailableError(
            "The latest financial year has no actual revenue or profit to use as a baseline."
        )

    records = _build_walk_forward_records(periods)
    records.append(
        {
            "financial_year": _next_financial_year(latest.financial_year),
            "forecast_type": "next_year_baseline",
            "predicted_revenue_inr_lakh": latest.revenue_inr_lakh,
            "predicted_profit_inr_lakh": latest.profit_inr_lakh,
            "basis_filing_ids": latest.filing_ids,
        }
    )

    run_id = str(uuid4())
    created_at = datetime.now(timezone.utc).isoformat()
    database = create_forecast_database(database_path, database_url)
    _store_run(database, run_id, created_at, records)
    return get_forecast_performance(
        financials,
        run_id,
        database_path,
        database_url,
    )


def get_forecast_performance(
    financials: FinancialAnalysisResponse,
    run_id: str | None = None,
    database_path: Path | None = None,
    database_url: str | None = None,
) -> ForecastPerformanceResponse:
    database = create_forecast_database(database_path, database_url)
    runs = _list_runs(database)
    selected_run_id = run_id or (runs[0].run_id if runs else None)
    selected_run = next(
        (run for run in runs if run.run_id == selected_run_id), None
    )
    if selected_run_id is not None and selected_run is None:
        raise ForecastRunNotFoundError("The requested forecast snapshot was not found.")

    records = (
        _load_run_values(database, selected_run_id)
        if selected_run_id is not None
        else {}
    )
    actuals_by_year = {period.financial_year: period for period in financials.periods}
    years = set(actuals_by_year) | set(records)
    comparisons: list[ForecastYearComparison] = []
    for year in sorted(years, key=_financial_year_start):
        actual = actuals_by_year.get(year)
        record = records.get(year)
        predicted_revenue = (
            record["predicted_revenue_inr_lakh"] if record is not None else None
        )
        predicted_profit = (
            record["predicted_profit_inr_lakh"] if record is not None else None
        )
        actual_revenue = actual.revenue_inr_lakh if actual is not None else None
        actual_profit = actual.profit_inr_lakh if actual is not None else None
        comparisons.append(
            ForecastYearComparison(
                financial_year=year,
                forecast_type=record["forecast_type"] if record is not None else None,
                is_missing=actual.is_missing if actual is not None else True,
                actual_revenue_inr_lakh=actual_revenue,
                predicted_revenue_inr_lakh=predicted_revenue,
                revenue_difference_inr_lakh=_difference(
                    actual_revenue, predicted_revenue
                ),
                revenue_percentage_error_pct=_percentage_error(
                    actual_revenue, predicted_revenue
                ),
                actual_profit_inr_lakh=actual_profit,
                predicted_profit_inr_lakh=predicted_profit,
                profit_difference_inr_lakh=_difference(
                    actual_profit, predicted_profit
                ),
                profit_percentage_error_pct=_percentage_error(
                    actual_profit, predicted_profit
                ),
                actual_filing_ids=actual.filing_ids if actual is not None else [],
                forecast_basis_filing_ids=(
                    json.loads(record["basis_filing_ids"]) if record is not None else []
                ),
            )
        )

    return ForecastPerformanceResponse(
        company=financials.company,
        model_name=selected_run.model_name if selected_run is not None else MODEL_NAME,
        method=METHOD,
        limitations=LIMITATIONS,
        selected_run_id=selected_run_id,
        runs=runs,
        comparisons=comparisons,
        missing_financial_years=financials.missing_financial_years,
    )

import os
import re
import sqlite3
import sys
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator
from urllib.parse import urlsplit
from uuid import uuid4

import pytest
import psycopg
from dotenv import dotenv_values
from psycopg import sql

from app.core.config import Settings
from app.models.financial import FinancialAnalysisResponse, FinancialPeriod
from app.services import forecast_database
from app.core.config import PROJECT_ROOT
from app.services.forecast_database import (
    ForecastDatabaseConfigurationError,
    ForecastDatabaseError,
    create_forecast_database,
)
from app.services.forecast_service import (
    MODEL_NAME,
    _load_run_values,
    _initialize_database,
    _list_runs,
    _store_run,
    generate_forecast_snapshot,
    get_forecast_performance,
)

TEST_NEON_BRANCH_ID = "br-twilight-paper-bsobbq5j"
PRODUCTION_NEON_BRANCH_ID = "br-tiny-river-bs9cm3fm"


def _analysis() -> FinancialAnalysisResponse:
    return FinancialAnalysisResponse(
        company="Database test",
        periods=[
            FinancialPeriod(
                financial_year="2022-23",
                revenue_inr_lakh=100,
                profit_inr_lakh=10,
                revenue_change_inr_lakh=None,
                revenue_growth_pct=None,
                profit_margin_pct=None,
                is_missing=False,
                filing_ids=["TEST-FILING-1"],
                revision_history_ids=[],
            )
        ],
        profitable_years=["2022-23"],
        loss_making_years=[],
        missing_financial_years=[],
    )


class SQLiteBackedPsycopgConnection:
    def __init__(self, database_path: Path) -> None:
        self.connection = sqlite3.connect(database_path, timeout=10)
        self.connection.row_factory = sqlite3.Row

    def cursor(self):
        return SQLiteBackedPsycopgCursor(self.connection.cursor())

    def __enter__(self):
        return self

    def __exit__(self, error_type, error, traceback):
        try:
            if error_type is None:
                self.connection.commit()
            else:
                self.connection.rollback()
        finally:
            self.connection.close()

    def execute(self, statement, parameters=()):
        return self.connection.execute(statement.replace("%s", "?"), parameters)

    def executemany(self, statement, parameters):
        return self.connection.executemany(
            statement.replace("%s", "?"), parameters
        )


class SQLiteBackedPsycopgCursor:
    def __init__(self, cursor: sqlite3.Cursor) -> None:
        self.cursor = cursor

    def __enter__(self):
        return self

    def __exit__(self, error_type, error, traceback):
        self.cursor.close()

    def executemany(self, statement, parameters):
        return self.cursor.executemany(statement.replace("%s", "?"), parameters)


def test_missing_database_url_selects_configured_sqlite(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    sqlite_path = tmp_path / "forecast.sqlite3"
    monkeypatch.setattr(
        forecast_database,
        "get_settings",
        lambda: Settings(database_url="", forecast_database_path=str(sqlite_path)),
    )

    database = create_forecast_database()

    assert database.dialect == "sqlite"
    assert database.database_path == sqlite_path


def test_database_url_selects_postgres_without_exposing_it(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    database_url = "postgresql://localhost/test_db"
    monkeypatch.setattr(
        forecast_database,
        "get_settings",
        lambda: Settings(database_url=database_url),
    )

    database = create_forecast_database()

    assert database.dialect == "postgres"
    assert database.database_url == database_url


def test_database_url_environment_variable_selects_postgres(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv(
        "DATABASE_URL",
        "postgresql://localhost/test_db",
    )
    monkeypatch.setattr(
        forecast_database,
        "get_settings",
        lambda: Settings(_env_file=None),
    )

    assert create_forecast_database().dialect == "postgres"


@pytest.mark.parametrize(
    "database_url",
    ["not-a-url", "sqlite:///tmp/forecasts.db", "postgresql:///missing-host"],
)
def test_invalid_database_url_is_rejected_without_connection(
    database_url: str,
) -> None:
    with pytest.raises(ForecastDatabaseConfigurationError):
        create_forecast_database(database_url=database_url)


def test_explicit_sqlite_database_initialization_is_idempotent_and_persistent(
    tmp_path: Path,
) -> None:
    database_path = tmp_path / "nested" / "forecast.sqlite3"
    database = create_forecast_database(database_path=database_path)
    _initialize_database(database)
    _initialize_database(database)

    response = generate_forecast_snapshot(_analysis(), database_path)

    assert response.selected_run_id
    assert response.runs[0].model_name == MODEL_NAME
    assert response.runs[0].record_count == 1
    assert database_path.exists()


def test_postgres_adapter_initializes_and_persists_snapshots(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    database_path = tmp_path / "postgres-driver-adapter.sqlite3"
    connection_options: list[dict[str, object]] = []

    def connect(database_url: str, **options):
        parsed = urlsplit(database_url)
        assert parsed.scheme == "postgresql"
        connection_options.append(options)
        return SQLiteBackedPsycopgConnection(database_path)

    monkeypatch.setattr(forecast_database.psycopg, "connect", connect)
    database_url = "postgresql://localhost/test_db"

    response = generate_forecast_snapshot(_analysis(), database_url=database_url)
    second = generate_forecast_snapshot(_analysis(), database_url=database_url)
    database = create_forecast_database(database_url=database_url)
    runs = _list_runs(database)
    archived = get_forecast_performance(_analysis(), response.selected_run_id, database_url=database_url)
    persisted = _load_run_values(database, response.selected_run_id)

    assert response.selected_run_id != second.selected_run_id
    assert {run.run_id for run in runs} == {
        response.selected_run_id,
        second.selected_run_id,
    }
    assert all(run.model_name == MODEL_NAME and run.record_count == 1 for run in runs)
    assert archived.selected_run_id == response.selected_run_id
    assert persisted["2023-24"]["predicted_revenue_inr_lakh"] == 100
    assert persisted["2023-24"]["basis_filing_ids"] == '["TEST-FILING-1"]'
    assert connection_options
    assert all(options["sslmode"] == "require" for options in connection_options)
    assert all(options["prepare_threshold"] is None for options in connection_options)
    assert all(options["connect_timeout"] == 10 for options in connection_options)


def test_postgres_bulk_execution_uses_and_closes_cursor() -> None:
    class RecordingCursor:
        def __init__(self) -> None:
            self.calls: list[tuple[str, list[tuple[str, str]]]] = []
            self.closed = False

        def __enter__(self):
            return self

        def __exit__(self, error_type, error, traceback):
            self.closed = True

        def executemany(self, statement, parameters):
            self.calls.append((statement, parameters))

    class Connection:
        def __init__(self, cursor: RecordingCursor) -> None:
            self.recording_cursor = cursor
            self.cursor_requested = False

        def cursor(self):
            self.cursor_requested = True
            return self.recording_cursor

        def executemany(self, statement, parameters):
            pytest.fail("PostgreSQL bulk execution must use a cursor.")

    cursor = RecordingCursor()
    connection = Connection(cursor)
    database = forecast_database.ForecastDatabase("postgres")
    statement = "INSERT INTO forecast_runs (run_id, model_name) VALUES (%s, %s)"
    parameters = [("run-1", "model-a"), ("run-2", "model-a")]

    result = database.execute(connection, statement, parameters, many=True)

    assert connection.cursor_requested
    assert cursor.calls == [(statement, parameters)]
    assert cursor.closed
    assert result is None


def test_snapshot_insert_rolls_back_all_rows_on_failure(
    tmp_path: Path,
) -> None:
    database = create_forecast_database(database_path=tmp_path / "rollback.sqlite3")
    duplicated_records = [
        {
            "financial_year": "2023-24",
            "forecast_type": "walk_forward_backtest",
            "predicted_revenue_inr_lakh": 100,
            "predicted_profit_inr_lakh": 10,
            "basis_filing_ids": ["TEST-FILING-1"],
        },
        {
            "financial_year": "2023-24",
            "forecast_type": "next_year_baseline",
            "predicted_revenue_inr_lakh": 120,
            "predicted_profit_inr_lakh": 12,
            "basis_filing_ids": ["TEST-FILING-2"],
        },
    ]

    with pytest.raises(ForecastDatabaseError):
        _store_run(database, "rollback-run", "2026-01-01T00:00:00+00:00", duplicated_records)

    assert _list_runs(database) == []


def test_postgres_snapshot_insert_rolls_back_all_rows(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    database_path = tmp_path / "postgres-rollback-adapter.sqlite3"

    monkeypatch.setattr(
        forecast_database.psycopg,
        "connect",
        lambda database_url, **options: SQLiteBackedPsycopgConnection(database_path),
    )
    database = create_forecast_database(
        database_url="postgresql://localhost/test_db"
    )
    duplicate_records = [
        {
            "financial_year": "2023-24",
            "forecast_type": "walk_forward_backtest",
            "predicted_revenue_inr_lakh": 100,
            "predicted_profit_inr_lakh": 10,
            "basis_filing_ids": ["TEST-FILING-1"],
        },
        {
            "financial_year": "2023-24",
            "forecast_type": "next_year_baseline",
            "predicted_revenue_inr_lakh": 120,
            "predicted_profit_inr_lakh": 12,
            "basis_filing_ids": ["TEST-FILING-2"],
        },
    ]

    with pytest.raises(ForecastDatabaseError):
        _store_run(database, "postgres-rollback-run", "2026-01-01T00:00:00+00:00", duplicate_records)

    assert _list_runs(database) == []


def _neon_test_connection_url() -> str:
    database_url = os.environ.get("FILESTORY_TEST_POSTGRES_URL")
    if not database_url:
        pytest.skip("Set FILESTORY_TEST_POSTGRES_URL to run the Neon integration test.")

    local_config = dotenv_values(PROJECT_ROOT / ".env.local")
    configured_url = local_config.get("DATABASE_URL")
    configured_branch_id = local_config.get("NEON_BRANCH_ID")
    process_branch_id = os.environ.get("NEON_BRANCH_ID")

    if (
        configured_branch_id == PRODUCTION_NEON_BRANCH_ID
        or process_branch_id == PRODUCTION_NEON_BRANCH_ID
    ):
        pytest.fail(
            "Refusing to run the integration test against the production Neon branch.",
            pytrace=False,
        )
    if configured_branch_id != TEST_NEON_BRANCH_ID:
        pytest.fail(
            "Refusing to run: .env.local NEON_BRANCH_ID does not identify the approved test branch.",
            pytrace=False,
        )
    if process_branch_id is not None and process_branch_id != configured_branch_id:
        pytest.fail(
            "Refusing to run: process NEON_BRANCH_ID conflicts with .env.local.",
            pytrace=False,
        )
    if not configured_url or database_url != configured_url:
        pytest.fail(
            "Refusing to run: FILESTORY_TEST_POSTGRES_URL does not match .env.local DATABASE_URL.",
            pytrace=False,
        )

    try:
        parsed = urlsplit(database_url)
        valid_neon_url = (
            parsed.scheme in {"postgres", "postgresql"}
            and parsed.hostname is not None
            and parsed.hostname.endswith(".neon.tech")
            and bool(parsed.path.strip("/"))
        )
    except ValueError:
        valid_neon_url = False
    if not valid_neon_url:
        pytest.fail(
            "FILESTORY_TEST_POSTGRES_URL must be a valid Neon PostgreSQL URL.",
            pytrace=False,
        )
    return database_url


@contextmanager
def _isolated_neon_test_schema(database_url: str) -> Iterator[str]:
    schema_name = f"filesure_forecast_it_{uuid4().hex}"
    connect = psycopg.connect
    schema_created = False

    try:
        try:
            with connect(
                database_url,
                connect_timeout=10,
                prepare_threshold=None,
                sslmode="require",
                autocommit=True,
            ) as connection:
                connection.execute(
                    sql.SQL("CREATE SCHEMA {}").format(sql.Identifier(schema_name))
                )
                schema_created = True
        except psycopg.Error:
            pytest.fail(
                "Could not initialize the isolated Neon test schema; connection details suppressed.",
                pytrace=False,
            )

        yield schema_name
    finally:
        if schema_created:
            test_exception_active = sys.exc_info()[0] is not None
            try:
                with connect(
                    database_url,
                    connect_timeout=10,
                    prepare_threshold=None,
                    sslmode="require",
                    autocommit=True,
                ) as connection:
                    connection.execute(
                        sql.SQL("DROP SCHEMA {} CASCADE").format(
                            sql.Identifier(schema_name)
                        )
                    )
            except psycopg.Error:
                if not test_exception_active:
                    pytest.fail(
                        "Could not clean up the isolated Neon test schema; connection details suppressed.",
                        pytrace=False,
                    )


def _write_neon_guard_environment(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
    *,
    database_url: str,
    branch_id: str,
) -> None:
    (tmp_path / ".env.local").write_text(
        f"DATABASE_URL={database_url}\nNEON_BRANCH_ID={branch_id}\n",
        encoding="utf-8",
    )
    monkeypatch.setattr(sys.modules[__name__], "PROJECT_ROOT", tmp_path)
    monkeypatch.setenv("FILESTORY_TEST_POSTGRES_URL", database_url)
    monkeypatch.delenv("NEON_BRANCH_ID", raising=False)


TEST_NEON_URL = "postgresql://test-branch.neon.tech/test_db"


def test_integration_guard_accepts_matching_test_branch_and_url(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    _write_neon_guard_environment(
        monkeypatch,
        tmp_path,
        database_url=TEST_NEON_URL,
        branch_id=TEST_NEON_BRANCH_ID,
    )

    assert _neon_test_connection_url() == TEST_NEON_URL


def test_integration_guard_rejects_production_branch(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    _write_neon_guard_environment(
        monkeypatch,
        tmp_path,
        database_url=TEST_NEON_URL,
        branch_id=PRODUCTION_NEON_BRANCH_ID,
    )

    with pytest.raises(pytest.fail.Exception, match="production Neon branch"):
        _neon_test_connection_url()


def test_integration_guard_rejects_production_process_branch_id(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    _write_neon_guard_environment(
        monkeypatch,
        tmp_path,
        database_url=TEST_NEON_URL,
        branch_id=TEST_NEON_BRANCH_ID,
    )
    monkeypatch.setenv("NEON_BRANCH_ID", PRODUCTION_NEON_BRANCH_ID)

    with pytest.raises(pytest.fail.Exception, match="production Neon branch"):
        _neon_test_connection_url()


def test_integration_guard_rejects_test_url_that_differs_from_dotenv(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    _write_neon_guard_environment(
        monkeypatch,
        tmp_path,
        database_url=TEST_NEON_URL,
        branch_id=TEST_NEON_BRANCH_ID,
    )
    monkeypatch.setenv(
        "FILESTORY_TEST_POSTGRES_URL",
        "postgresql://different-branch.neon.tech/test_db",
    )

    with pytest.raises(pytest.fail.Exception, match="does not match .env.local DATABASE_URL"):
        _neon_test_connection_url()


def test_integration_guard_rejects_conflicting_process_branch_id(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    _write_neon_guard_environment(
        monkeypatch,
        tmp_path,
        database_url=TEST_NEON_URL,
        branch_id=TEST_NEON_BRANCH_ID,
    )
    monkeypatch.setenv("NEON_BRANCH_ID", "br-unexpected-branch")

    with pytest.raises(pytest.fail.Exception, match="process NEON_BRANCH_ID conflicts"):
        _neon_test_connection_url()


def test_integration_guard_requires_explicit_test_url(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.delenv("FILESTORY_TEST_POSTGRES_URL", raising=False)

    with pytest.raises(pytest.skip.Exception, match="Set FILESTORY_TEST_POSTGRES_URL"):
        _neon_test_connection_url()


def test_neon_test_schema_is_cleaned_up_after_body_failure(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    statements = []
    connection_options = []

    class RecordingConnection:
        def __enter__(self):
            return self

        def __exit__(self, error_type, error, traceback):
            return False

        def execute(self, statement):
            statements.append(statement)
            if statement.as_string().startswith("DROP SCHEMA "):
                raise psycopg.Error("synthetic cleanup failure")

    def connect(database_url: str, **options):
        connection_options.append(options)
        return RecordingConnection()

    monkeypatch.setattr(psycopg, "connect", connect)
    created_schema_names = []

    with pytest.raises(RuntimeError, match="simulated test-body failure"):
        with _isolated_neon_test_schema("postgresql://localhost/test_db") as schema_name:
            created_schema_names.append(schema_name)
            raise RuntimeError("simulated test-body failure")

    assert len(created_schema_names) == 1
    schema_name = created_schema_names[0]
    assert re.fullmatch(r"filesure_forecast_it_[0-9a-f]{32}", schema_name)
    assert len(statements) == 2
    assert len(connection_options) == 2
    assert all(options["autocommit"] is True for options in connection_options)

    create_statement, drop_statement = statements
    assert isinstance(create_statement, sql.Composed)
    assert isinstance(drop_statement, sql.Composed)
    assert create_statement.as_string() == f'CREATE SCHEMA "{schema_name}"'
    assert drop_statement.as_string() == f'DROP SCHEMA "{schema_name}" CASCADE'


def test_neon_test_schema_cleanup_failure_is_sanitized_after_success(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    class CleanupFailureConnection:
        def __enter__(self):
            return self

        def __exit__(self, error_type, error, traceback):
            return False

        def execute(self, statement):
            if statement.as_string().startswith("DROP SCHEMA "):
                raise psycopg.Error("synthetic cleanup failure")

    monkeypatch.setattr(
        psycopg,
        "connect",
        lambda database_url, **options: CleanupFailureConnection(),
    )

    with pytest.raises(
        pytest.fail.Exception,
        match="Could not clean up the isolated Neon test schema",
    ) as error:
        with _isolated_neon_test_schema("postgresql://localhost/test_db"):
            pass

    assert "synthetic cleanup failure" not in str(error.value)


def test_optional_neon_postgres_integration(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    database_url = _neon_test_connection_url()
    with _isolated_neon_test_schema(database_url) as schema_name:
        _run_neon_forecast_checks(database_url, schema_name, monkeypatch)


def _run_neon_forecast_checks(
    database_url: str,
    schema_name: str,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    connect = forecast_database.psycopg.connect

    def connect_in_test_schema(connection_url: str, **options):
        connection = connect(connection_url, **options)
        try:
            connection.execute(
                sql.SQL("SET LOCAL search_path TO {}").format(
                    sql.Identifier(schema_name)
                )
            )
        except psycopg.Error:
            connection.close()
            raise
        return connection

    monkeypatch.setattr(
        forecast_database.psycopg,
        "connect",
        connect_in_test_schema,
    )

    database = create_forecast_database(database_url=database_url)
    _initialize_database(database)
    first = generate_forecast_snapshot(_analysis(), database_url=database_url)
    second = generate_forecast_snapshot(_analysis(), database_url=database_url)

    # These service calls open independent connections, proving the snapshot persists.
    reloaded = get_forecast_performance(
        _analysis(),
        first.selected_run_id,
        database_url=database_url,
    )
    runs_before_rollback = _list_runs(database)
    first_values = _load_run_values(database, first.selected_run_id)

    failed_run_id = str(uuid4())
    duplicate_records = [
        {
            "financial_year": "2023-24",
            "forecast_type": "walk_forward_backtest",
            "predicted_revenue_inr_lakh": 100,
            "predicted_profit_inr_lakh": 10,
            "basis_filing_ids": ["TEST-FILING-1"],
        },
        {
            "financial_year": "2023-24",
            "forecast_type": "next_year_baseline",
            "predicted_revenue_inr_lakh": 120,
            "predicted_profit_inr_lakh": 12,
            "basis_filing_ids": ["TEST-FILING-2"],
        },
    ]
    with pytest.raises(ForecastDatabaseError):
        _store_run(
            database,
            failed_run_id,
            "2026-01-01T00:00:00+00:00",
            duplicate_records,
        )
    runs_after_rollback = _list_runs(database)

    assert first.selected_run_id != second.selected_run_id
    assert reloaded.selected_run_id == first.selected_run_id
    assert reloaded.runs[0].model_name == MODEL_NAME
    assert first_values["2023-24"]["predicted_revenue_inr_lakh"] == 100
    assert first_values["2023-24"]["basis_filing_ids"] == '["TEST-FILING-1"]'
    assert {run.run_id for run in runs_before_rollback} == {
        first.selected_run_id,
        second.selected_run_id,
    }
    assert {run.run_id for run in runs_after_rollback} == {
        first.selected_run_id,
        second.selected_run_id,
    }

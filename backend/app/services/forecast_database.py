import sqlite3
from contextlib import closing, contextmanager
from pathlib import Path
from typing import Any, Iterator, Literal
from urllib.parse import urlsplit

import psycopg
from psycopg.rows import dict_row

from app.core.config import BACKEND_ROOT, get_settings


class ForecastStorageError(RuntimeError):
    pass


class ForecastDatabaseConfigurationError(ForecastStorageError):
    pass


class ForecastDatabaseError(ForecastStorageError):
    pass


class ForecastDatabase:
    def __init__(
        self,
        dialect: Literal["sqlite", "postgres"],
        *,
        database_path: Path | None = None,
        database_url: str | None = None,
    ) -> None:
        self.dialect = dialect
        self.database_path = database_path
        self.database_url = database_url

    @property
    def is_postgres(self) -> bool:
        return self.dialect == "postgres"

    def execute(
        self,
        connection: Any,
        statement: str,
        parameters: tuple[Any, ...] | list[tuple[Any, ...]] = (),
        *,
        many: bool = False,
    ) -> Any:
        query = statement if self.is_postgres else statement.replace("%s", "?")
        if many:
            if self.is_postgres:
                with connection.cursor() as cursor:
                    cursor.executemany(query, parameters)
                return None
            return connection.executemany(query, parameters)
        return connection.execute(query, parameters)

    @contextmanager
    def connection(self) -> Iterator[Any]:
        try:
            if self.is_postgres:
                if self.database_url is None:
                    raise ForecastDatabaseConfigurationError(
                        "DATABASE_URL must be a valid PostgreSQL connection URL."
                    )
                with psycopg.connect(
                    self.database_url,
                    connect_timeout=10,
                    prepare_threshold=None,
                    row_factory=dict_row,
                    sslmode="require",
                ) as connection:
                    yield connection
                return

            if self.database_path is None:
                raise ForecastDatabaseConfigurationError(
                    "A SQLite forecast database path is not configured."
                )
            self.database_path.parent.mkdir(parents=True, exist_ok=True)
            with closing(
                sqlite3.connect(self.database_path, timeout=10)
            ) as connection:
                connection.row_factory = sqlite3.Row
                connection.execute("PRAGMA foreign_keys = ON")
                with connection:
                    yield connection
        except ForecastStorageError:
            raise
        except (OSError, sqlite3.Error, psycopg.Error):
            raise ForecastDatabaseError(
                "Forecast storage is unavailable. Check database configuration and connectivity."
            ) from None


def _validate_database_url(database_url: str) -> str:
    normalized_url = database_url.strip()
    try:
        parsed = urlsplit(normalized_url)
        valid = (
            parsed.scheme in {"postgres", "postgresql"}
            and bool(parsed.hostname)
            and bool(parsed.path.strip("/"))
        )
    except ValueError:
        valid = False
    if not valid:
        raise ForecastDatabaseConfigurationError(
            "DATABASE_URL must be a valid PostgreSQL connection URL."
        )
    return normalized_url


def get_forecast_database_path() -> Path:
    configured_path = Path(get_settings().forecast_database_path).expanduser()
    if configured_path.is_absolute():
        return configured_path
    return BACKEND_ROOT / configured_path


def get_forecast_database_url() -> str | None:
    configured_url = get_settings().database_url
    if configured_url is None or not configured_url.strip():
        return None
    return configured_url.strip()


def create_forecast_database(
    database_path: Path | None = None,
    database_url: str | None = None,
) -> ForecastDatabase:
    if database_path is not None and database_url is not None:
        raise ForecastDatabaseConfigurationError(
            "Configure either a SQLite path or DATABASE_URL, not both."
        )

    if database_path is not None:
        return ForecastDatabase("sqlite", database_path=database_path)

    resolved_url = (
        database_url if database_url is not None else get_forecast_database_url()
    )
    if resolved_url is not None and resolved_url.strip():
        return ForecastDatabase(
            "postgres",
            database_url=_validate_database_url(resolved_url),
        )

    return ForecastDatabase("sqlite", database_path=get_forecast_database_path())

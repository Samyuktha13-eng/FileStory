from typing import Literal

from pydantic import BaseModel, Field


class Anomaly(BaseModel):
    category: Literal[
        "revenue_movement",
        "profit_movement",
        "missing_financial_year",
        "duplicate_filing",
        "chronology_inconsistency",
    ]
    severity: Literal["info", "warning"]
    financial_year: str | None = None
    message: str
    explanation: str
    filing_ids: list[str]
    record_indexes: list[int] = Field(default_factory=list)


class AnomaliesResponse(BaseModel):
    company: str
    anomalies: list[Anomaly]

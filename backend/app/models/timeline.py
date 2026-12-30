from typing import Any

from pydantic import BaseModel


class TimelineEvent(BaseModel):
    filed_date: str
    filing_id: str
    form: str
    financial_year: str | None = None
    title: str
    description: str
    original_record: dict[str, Any]


class TimelineResponse(BaseModel):
    company: str
    events: list[TimelineEvent]

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class OriginalFiling(BaseModel):
    id: str = Field(min_length=1)
    form: str = Field(min_length=1)
    filed: str = Field(min_length=1)
    financial_year: str | None = None

    model_config = ConfigDict(extra="allow")


class FilingDataset(BaseModel):
    note: str | None = None
    company: str = Field(min_length=1)
    filings: list[dict[str, Any]]

    model_config = ConfigDict(extra="allow")

    @field_validator("filings")
    @classmethod
    def validate_filing_records(cls, filings: list[dict[str, Any]]) -> list[dict[str, Any]]:
        for record in filings:
            OriginalFiling.model_validate(record)
        return filings


class NormalizedFinancials(BaseModel):
    unit_original: str | None = None
    revenue_original: int | float | None = None
    profit_original: int | float | None = None
    revenue_inr_lakh: float | None = None
    profit_inr_lakh: float | None = None


class NormalizedFiling(BaseModel):
    id: str
    form: str
    filed_date: str
    financial_year: str | None = None
    original_record: dict[str, Any]
    financials: NormalizedFinancials | None = None
    is_duplicate: bool = False
    duplicate_of_record_index: int | None = None
    record_index: int = Field(ge=1)
    is_revised: bool = False
    is_primary_financial: bool | None = None
    revision_status: Literal["none", "primary", "revised", "superseded"] = "none"


class FilingsResponse(BaseModel):
    company: str
    filings: list[NormalizedFiling]

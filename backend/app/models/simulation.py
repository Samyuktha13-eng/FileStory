import math
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

IndustryKey = Literal["manufacturing", "it_services", "retail"]
ScenarioName = Literal["conservative", "moderate", "optimistic"]
ParameterInputType = Literal["percent", "currency", "integer"]
ParameterDefaultSource = Literal[
    "illustrative_default", "derived_from_filings", "user_required"
]
AssumptionSource = Literal[
    "filing_derived", "illustrative_default", "user_entered"
]


class IndustryOption(BaseModel):
    key: IndustryKey
    label: str
    description: str


class IndustryListResponse(BaseModel):
    industries: list[IndustryOption]


class SimulationParameterDefinition(BaseModel):
    key: str
    label: str
    description: str
    default_value: float | None
    minimum: float
    maximum: float
    input_type: ParameterInputType
    unit: str
    required: bool
    default_source: ParameterDefaultSource
    step: float


class SimulationParameterConfig(BaseModel):
    industry: IndustryKey
    industry_label: str
    parameters: list[SimulationParameterDefinition]


def _validate_numeric_input(value: object) -> object:
    if not isinstance(value, dict):
        raise ValueError("Parameters must be an object of numeric values.")
    for key, item in value.items():
        if (
            not isinstance(key, str)
            or isinstance(item, bool)
            or not isinstance(item, (int, float))
            or not math.isfinite(item)
        ):
            raise ValueError("Each parameter must be a finite numeric value.")
    return value


class SimulationRequest(BaseModel):
    industry: IndustryKey
    projection_years: Literal[1, 3, 5] = 5
    parameters: dict[str, float] = Field(default_factory=dict)

    @field_validator("parameters", mode="before")
    @classmethod
    def validate_parameter_values(cls, value: object) -> object:
        return _validate_numeric_input(value)


class ScenarioAdjustment(BaseModel):
    name: ScenarioName
    revenue_growth_adjustment_pct: float = Field(ge=-90, le=200)
    expense_change_pct: float = Field(ge=-90, le=300)

    @field_validator(
        "revenue_growth_adjustment_pct",
        "expense_change_pct",
        mode="before",
    )
    @classmethod
    def validate_finite_adjustment(cls, value: object) -> object:
        if (
            isinstance(value, bool)
            or not isinstance(value, (int, float))
            or not math.isfinite(value)
        ):
            raise ValueError("Scenario adjustments must be finite numbers.")
        return value


class ScenarioCompareRequest(SimulationRequest):
    scenarios: list[ScenarioAdjustment] = Field(min_length=3, max_length=3)

    @model_validator(mode="after")
    def validate_scenario_names(self) -> "ScenarioCompareRequest":
        names = [scenario.name for scenario in self.scenarios]
        if set(names) != {"conservative", "moderate", "optimistic"}:
            raise ValueError(
                "Provide exactly one conservative, moderate, and optimistic scenario."
            )
        return self


class HistoricalSimulationYear(BaseModel):
    financial_year: str
    data_type: Literal["actual", "missing"]
    revenue_inr_lakh: float | None
    profit_inr_lakh: float | None
    revenue_growth_pct: float | None
    profit_margin_pct: float | None
    filing_ids: list[str]


class ProjectedSimulationYear(BaseModel):
    financial_year: str
    data_type: Literal["projected"] = "projected"
    revenue_inr_lakh: float
    revenue_growth_pct: float
    estimated_expenses_inr_lakh: float
    estimated_profit_inr_lakh: float
    profit_margin_pct: float


class SimulationAssumption(BaseModel):
    key: str
    label: str
    value: float
    unit: str
    source: AssumptionSource
    explanation: str


class SimulationResponse(BaseModel):
    company: str
    is_fictional: bool
    industry: IndustryKey
    industry_label: str
    currency: Literal["INR"] = "INR"
    unit: Literal["lakh"] = "lakh"
    projection_years: Literal[1, 3, 5]
    latest_actual: HistoricalSimulationYear
    historical: list[HistoricalSimulationYear]
    projections: list[ProjectedSimulationYear]
    assumptions: list[SimulationAssumption]
    warnings: list[str]
    methodology: list[str]


class ScenarioResult(BaseModel):
    name: ScenarioName
    label: str
    revenue_growth_adjustment_pct: float
    expense_change_pct: float
    result: SimulationResponse


class ScenarioCompareResponse(BaseModel):
    company: str
    industry: IndustryKey
    industry_label: str
    projection_years: Literal[1, 3, 5]
    scenarios: list[ScenarioResult]

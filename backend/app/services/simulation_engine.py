import math
import re
from dataclasses import dataclass
from typing import Literal

from app.models.financial import FinancialAnalysisResponse, FinancialPeriod
from app.models.simulation import (
    AssumptionSource,
    HistoricalSimulationYear,
    IndustryKey,
    ProjectedSimulationYear,
    ScenarioAdjustment,
    SimulationAssumption,
    SimulationParameterConfig,
    SimulationResponse,
)
from app.services.company_pipeline import ProcessedCompanyData
from app.services.simulation_config import (
    ParameterSpec,
    build_parameter_config,
    industry_label,
    parameter_specs,
)

_FINANCIAL_YEAR_PATTERN = re.compile(r"^(\d{4})-(\d{2}|\d{4})$")
_MAX_EFFECTIVE_REVENUE_GROWTH_PCT = 500
_SCENARIO_LABELS = {
    "conservative": "Conservative",
    "moderate": "Moderate",
    "optimistic": "Optimistic",
}


class SimulationValidationError(ValueError):
    """Raised when simulation inputs cannot produce a meaningful projection."""


class UnsupportedIndustryError(ValueError):
    """Raised when a requested industry has no parameter configuration."""


@dataclass(frozen=True)
class ValidatedParameters:
    values: dict[str, float]
    definitions: dict[str, ParameterSpec]
    default_values: dict[str, float | None]
    default_sources: dict[str, str]


def _financial_year_start(financial_year: str) -> int:
    match = _FINANCIAL_YEAR_PATTERN.fullmatch(financial_year)
    if match is None:
        raise SimulationValidationError(
            f"Unsupported financial year format: {financial_year!r}."
        )
    start = int(match.group(1))
    end = int(match.group(2))
    if end < 100:
        end += (start // 100) * 100
        if end < start:
            end += 100
    if end != start + 1:
        raise SimulationValidationError(
            f"Financial year must cover consecutive years: {financial_year!r}."
        )
    return start


def _next_financial_year(financial_year: str, offset: int) -> str:
    start = _financial_year_start(financial_year) + offset
    return f"{start}-{(start + 1) % 100:02d}"


def _latest_valid_period(
    financials: FinancialAnalysisResponse,
) -> FinancialPeriod | None:
    valid_periods = [
        period
        for period in financials.periods
        if not period.is_missing
        and period.revenue_inr_lakh is not None
        and period.revenue_inr_lakh > 0
    ]
    return max(
        valid_periods,
        key=lambda period: _financial_year_start(period.financial_year),
        default=None,
    )


def _derived_expense_ratio_pct(
    financials: FinancialAnalysisResponse,
) -> float | None:
    latest = _latest_valid_period(financials)
    if (
        latest is None
        or latest.revenue_inr_lakh is None
        or latest.profit_inr_lakh is None
    ):
        return None
    ratio = (latest.revenue_inr_lakh - latest.profit_inr_lakh) / latest.revenue_inr_lakh * 100
    if not math.isfinite(ratio) or not 0 <= ratio <= 200:
        return None
    return round(ratio, 6)


def get_parameter_config(
    industry: str,
    financials: FinancialAnalysisResponse,
) -> SimulationParameterConfig:
    if industry not in ("manufacturing", "it_services", "retail"):
        raise UnsupportedIndustryError(f"Unsupported industry: {industry!r}.")
    typed_industry = industry
    return build_parameter_config(
        typed_industry,
        _derived_expense_ratio_pct(financials),
    )


def _validate_parameters(
    industry: IndustryKey,
    financials: FinancialAnalysisResponse,
    supplied: dict[str, float],
) -> ValidatedParameters:
    specs = parameter_specs(industry)
    definitions = {spec.key: spec for spec in specs}
    unknown = sorted(set(supplied) - set(definitions))
    if unknown:
        raise SimulationValidationError(
            f"Unsupported parameter(s) for {industry_label(industry)}: {', '.join(unknown)}."
        )

    config = build_parameter_config(industry, _derived_expense_ratio_pct(financials))
    configured = {definition.key: definition for definition in config.parameters}
    values: dict[str, float] = {}
    default_values: dict[str, float | None] = {}
    default_sources: dict[str, str] = {}

    for spec in specs:
        definition = configured[spec.key]
        default_value = definition.default_value
        default_values[spec.key] = default_value
        default_sources[spec.key] = definition.default_source
        if spec.key in supplied:
            value = supplied[spec.key]
        elif default_value is not None:
            value = default_value
        else:
            raise SimulationValidationError(
                f"{spec.label} is required. Enter an assumption before running the simulation."
            )
        if not math.isfinite(value):
            raise SimulationValidationError(f"{spec.label} must be a finite number.")
        if value < spec.minimum or value > spec.maximum:
            raise SimulationValidationError(
                f"{spec.label} must be between {spec.minimum:g} and {spec.maximum:g} {spec.unit}."
            )
        if spec.input_type == "integer" and not float(value).is_integer():
            raise SimulationValidationError(f"{spec.label} must be a whole number.")
        values[spec.key] = value

    return ValidatedParameters(
        values=values,
        definitions=definitions,
        default_values=default_values,
        default_sources=default_sources,
    )


def _historical_year(period: FinancialPeriod) -> HistoricalSimulationYear:
    is_missing = period.is_missing or period.revenue_inr_lakh is None
    return HistoricalSimulationYear(
        financial_year=period.financial_year,
        data_type="missing" if is_missing else "actual",
        revenue_inr_lakh=period.revenue_inr_lakh,
        profit_inr_lakh=period.profit_inr_lakh,
        revenue_growth_pct=period.revenue_growth_pct,
        profit_margin_pct=period.profit_margin_pct,
        filing_ids=period.filing_ids,
    )


def _revenue_factors(
    industry: IndustryKey,
    values: dict[str, float],
    annual_growth_adjustment_pct: float,
    projection_index: int,
) -> list[float]:
    baseline_growth = values["expected_revenue_growth_pct"] + annual_growth_adjustment_pct
    if baseline_growth <= -100:
        raise SimulationValidationError(
            "The scenario-adjusted baseline revenue growth must be greater than -100%."
        )

    factors = [1 + baseline_growth / 100]
    if industry == "manufacturing":
        factors.extend(
            [
                1 + values["production_capacity_increase_pct"] / 100,
                1 + values["selling_price_change_pct"] / 100,
            ]
        )
    elif industry == "it_services":
        factors.extend(
            [
                1 + values["headcount_increase_pct"] / 100,
                1 + values["average_billing_rate_change_pct"] / 100,
            ]
        )
        if projection_index == 1:
            factors.append(
                values["employee_utilization_pct"] / values["current_utilization_pct"]
            )
    else:
        factors.extend(
            [
                1 + values["customer_growth_pct"] / 100,
                1 + values["average_order_value_change_pct"] / 100,
            ]
        )
        if projection_index == 1:
            factors.append(
                1
                + values["new_stores"]
                * values["new_store_revenue_uplift_pct"]
                / 100
            )
    return factors


def _expense_factors(industry: IndustryKey, values: dict[str, float]) -> list[float]:
    if industry == "manufacturing":
        return [
            1 + values["raw_material_cost_change_pct"] / 100,
            1 + values["workforce_expansion_pct"] / 100,
            1 - values["operating_expense_reduction_pct"] / 100,
        ]
    if industry == "it_services":
        return [
            1 + values["headcount_increase_pct"] / 100,
            1 + values["employee_cost_change_pct"] / 100,
            1 - values["operating_expense_reduction_pct"] / 100,
        ]
    return [
        1 + values["inventory_cost_change_pct"] / 100,
        1 - values["operating_expense_reduction_pct"] / 100,
    ]


def _assumptions(
    validated: ValidatedParameters,
    scenario: ScenarioAdjustment | None,
) -> list[SimulationAssumption]:
    assumptions: list[SimulationAssumption] = []
    for key, value in validated.values.items():
        spec = validated.definitions[key]
        default_value = validated.default_values[key]
        source: AssumptionSource
        if (
            default_value is not None
            and math.isclose(value, default_value, rel_tol=0, abs_tol=0.000001)
        ):
            source = (
                "filing_derived"
                if validated.default_sources[key] == "derived_from_filings"
                else "illustrative_default"
            )
        else:
            source = "user_entered"
        assumptions.append(
            SimulationAssumption(
                key=key,
                label=spec.label,
                value=value,
                unit=spec.unit,
                source=source,
                explanation=spec.description,
            )
        )
    if scenario is not None:
        assumptions.extend(
            [
                SimulationAssumption(
                    key="scenario_revenue_growth_adjustment_pct",
                    label="Scenario revenue growth adjustment",
                    value=scenario.revenue_growth_adjustment_pct,
                    unit="percentage points",
                    source="user_entered",
                    explanation="Added to the baseline annual revenue growth assumption.",
                ),
                SimulationAssumption(
                    key="scenario_expense_change_pct",
                    label="Scenario expense change",
                    value=scenario.expense_change_pct,
                    unit="%",
                    source="user_entered",
                    explanation="Applied as a relative adjustment to projected expenses.",
                ),
            ]
        )
    return assumptions


def run_simulation(
    data: ProcessedCompanyData,
    industry: IndustryKey,
    projection_years: Literal[1, 3, 5],
    supplied_parameters: dict[str, float],
    scenario: ScenarioAdjustment | None = None,
) -> SimulationResponse:
    latest = _latest_valid_period(data.financials)
    if latest is None or latest.revenue_inr_lakh is None:
        raise SimulationValidationError(
            "A positive reported revenue value is required to establish a projection baseline."
        )

    validated = _validate_parameters(industry, data.financials, supplied_parameters)
    values = validated.values
    expense_adjustment = scenario.expense_change_pct if scenario else 0
    scenario_expense_factor = 1 + expense_adjustment / 100
    if scenario_expense_factor <= 0:
        raise SimulationValidationError(
            "Scenario expense adjustment must leave projected expenses above zero."
        )

    annual_expense_factor = math.prod(_expense_factors(industry, values))
    if annual_expense_factor < 0:
        raise SimulationValidationError(
            "The selected cost assumptions produce a negative expense multiplier."
        )

    projections: list[ProjectedSimulationYear] = []
    previous_revenue = latest.revenue_inr_lakh
    expense_ratio = values["expense_ratio_pct"] / 100
    is_fictional = bool(
        data.source.note
        and (
            "fictional" in data.source.note.casefold()
            or "made up" in data.source.note.casefold()
        )
    )
    for year_index in range(1, projection_years + 1):
        revenue_multiplier = math.prod(
            _revenue_factors(
                industry,
                values,
                scenario.revenue_growth_adjustment_pct if scenario else 0,
                year_index,
            )
        )
        if revenue_multiplier > 1 + _MAX_EFFECTIVE_REVENUE_GROWTH_PCT / 100:
            raise SimulationValidationError(
                "The combined industry and scenario assumptions exceed the 500% maximum annual revenue growth."
            )
        revenue = previous_revenue * revenue_multiplier
        if not math.isfinite(revenue) or revenue <= 0:
            raise SimulationValidationError(
                "The selected assumptions result in non-positive or invalid projected revenue."
            )
        expenses = revenue * expense_ratio * annual_expense_factor * scenario_expense_factor
        profit = revenue - expenses
        if not all(math.isfinite(number) for number in (expenses, profit)):
            raise SimulationValidationError(
                "The selected assumptions result in non-finite projected expenses or profit."
            )
        growth = (revenue / previous_revenue - 1) * 100
        projections.append(
            ProjectedSimulationYear(
                financial_year=_next_financial_year(latest.financial_year, year_index),
                revenue_inr_lakh=round(revenue, 2),
                revenue_growth_pct=round(growth, 2),
                estimated_expenses_inr_lakh=round(expenses, 2),
                estimated_profit_inr_lakh=round(profit, 2),
                profit_margin_pct=round(profit / revenue * 100, 2),
            )
        )
        previous_revenue = revenue

    historical = [_historical_year(period) for period in data.financials.periods]
    latest_actual = _historical_year(latest)
    warnings = [
        "Industry is user-selected; the supplied company filings do not identify an industry."
    ]
    if data.financials.missing_financial_years:
        years = ", ".join(data.financials.missing_financial_years)
        warnings.append(
            f"Historical filings are missing for FY {years}. No values were interpolated; projections start after the latest valid reported year."
        )
    latest_start = _financial_year_start(latest.financial_year)
    unusable_newer_periods = [
        period.financial_year
        for period in data.financials.periods
        if _financial_year_start(period.financial_year) > latest_start
        and (
            period.revenue_inr_lakh is None
            or period.revenue_inr_lakh <= 0
            or period.is_missing
        )
    ]
    if unusable_newer_periods:
        years = ", ".join(unusable_newer_periods)
        warnings.append(
            f"No positive revenue is available for the newer period(s) FY {years}; the simulator uses FY {latest.financial_year} as its baseline."
        )
    if latest.profit_inr_lakh is None:
        warnings.append(
            "Reported profit is unavailable for the selected base year. It remains missing; projected profit uses the entered expense-ratio assumption."
        )

    expense_default = validated.default_values["expense_ratio_pct"]
    if expense_default is not None and math.isclose(
        values["expense_ratio_pct"], expense_default, rel_tol=0, abs_tol=0.000001
    ):
        warnings.append(
            "The filings do not provide an expense breakdown. The baseline expense ratio is a derived residual, (reported revenue − reported profit) ÷ revenue; it is not reported operating expense."
        )
    else:
        warnings.append(
            "The filings do not provide an expense breakdown. Projected expenses use the user-entered expense ratio and are estimates, not reported expenses."
        )
    if values.get("additional_investment_inr", 0) > 0:
        warnings.append(
            "Additional investment is displayed as an assumption but excluded from projected profit because financing, asset life, and depreciation data are unavailable."
        )
    if scenario is not None:
        warnings.append(
            f"{_SCENARIO_LABELS[scenario.name]} scenario adjustments are editable assumptions, not predictions or guarantees."
        )

    methodology = [
        "Latest valid baseline is the most recent financial year with positive reported revenue; historical gaps are not filled.",
        "Projected revenue = prior-year revenue × the baseline growth factor × selected industry revenue factors. First-year utilization/store adjustments are applied only once; combined annual growth above 500% is rejected.",
        "Estimated expenses = projected revenue × baseline expense ratio × selected industry cost factors × scenario expense adjustment.",
        "Estimated profit = projected revenue − estimated expenses. Profit margin = estimated profit ÷ projected revenue × 100.",
        "Industry effects are simplified and applied to total estimated costs where filings do not disclose cost categories. They are not a forecast of actual accounting expenses.",
        "Additional investment is informational only and is excluded from profit; no assumptions are made about funding, depreciation, or returns.",
    ]
    return SimulationResponse(
        company=data.source.company,
        is_fictional=is_fictional,
        industry=industry,
        industry_label=industry_label(industry),
        projection_years=projection_years,
        latest_actual=latest_actual,
        historical=historical,
        projections=projections,
        assumptions=_assumptions(validated, scenario),
        warnings=warnings,
        methodology=methodology,
    )


def scenario_label(name: str) -> str:
    return _SCENARIO_LABELS[name]

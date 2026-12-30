from dataclasses import dataclass, replace
from typing import Literal

from app.models.simulation import (
    IndustryKey,
    IndustryListResponse,
    IndustryOption,
    ParameterDefaultSource,
    SimulationParameterConfig,
    SimulationParameterDefinition,
)


@dataclass(frozen=True)
class ParameterSpec:
    key: str
    label: str
    description: str
    default_value: float | None
    minimum: float
    maximum: float
    input_type: Literal["percent", "currency", "integer"]
    unit: str
    required: bool = False
    default_source: ParameterDefaultSource = "illustrative_default"
    step: float = 1


_INDUSTRIES: dict[IndustryKey, tuple[str, str]] = {
    "manufacturing": (
        "Manufacturing",
        "Capacity, selling-price, workforce, and raw-material cost assumptions.",
    ),
    "it_services": (
        "IT services",
        "Headcount, billing-rate, utilization, and employee-cost assumptions.",
    ),
    "retail": (
        "Retail",
        "Customer, order-value, store expansion, and inventory-cost assumptions.",
    ),
}

_COMMON_PARAMETERS = (
    ParameterSpec(
        key="expected_revenue_growth_pct",
        label="Expected annual revenue growth",
        description=(
            "Illustrative baseline growth, before the selected industry's other "
            "revenue drivers are applied."
        ),
        default_value=10,
        minimum=-90,
        maximum=200,
        input_type="percent",
        unit="%",
        step=0.5,
    ),
    ParameterSpec(
        key="expense_ratio_pct",
        label="Estimated total expense ratio",
        description=(
            "Baseline residual expense assumption. The default, when available, "
            "is derived as (reported revenue − reported profit) ÷ revenue; filings "
            "do not provide an expense breakdown."
        ),
        default_value=None,
        minimum=0,
        maximum=200,
        input_type="percent",
        unit="%",
        required=True,
        default_source="user_required",
        step=0.5,
    ),
)

_INDUSTRY_PARAMETERS: dict[IndustryKey, tuple[ParameterSpec, ...]] = {
    "manufacturing": (
        ParameterSpec(
            "production_capacity_increase_pct",
            "Annual production capacity increase",
            "Modeled as an annual revenue-growth factor, assuming demand supports the extra capacity.",
            0,
            0,
            200,
            "percent",
            "%",
            step=0.5,
        ),
        ParameterSpec(
            "raw_material_cost_change_pct",
            "Annual raw-material cost change",
            "Applied to the total estimated expense base because raw-material costs are not separately reported.",
            0,
            -90,
            200,
            "percent",
            "%",
            step=0.5,
        ),
        ParameterSpec(
            "operating_expense_reduction_pct",
            "Annual operating expense reduction",
            "Applied as a reduction to the total estimated expense base; no operating-expense breakdown is available.",
            0,
            0,
            90,
            "percent",
            "%",
            step=0.5,
        ),
        ParameterSpec(
            "selling_price_change_pct",
            "Annual selling-price change",
            "Modeled as an annual revenue factor, assuming sales volume is unchanged by price changes.",
            0,
            -90,
            200,
            "percent",
            "%",
            step=0.5,
        ),
        ParameterSpec(
            "additional_investment_inr",
            "Additional investment",
            "Displayed as context only; investment is excluded from profit without financing and depreciation assumptions.",
            0,
            0,
            1_000_000_000_000,
            "currency",
            "INR",
            step=100_000,
        ),
        ParameterSpec(
            "workforce_expansion_pct",
            "Annual workforce expansion",
            "Applied as an annual increase to total estimated expenses because payroll is not separately reported.",
            0,
            0,
            200,
            "percent",
            "%",
            step=0.5,
        ),
    ),
    "it_services": (
        ParameterSpec(
            "headcount_increase_pct",
            "Annual employee headcount increase",
            "Modeled as an annual revenue and total-expense factor, assuming proportional productivity and staffing cost.",
            0,
            0,
            200,
            "percent",
            "%",
            step=0.5,
        ),
        ParameterSpec(
            "average_billing_rate_change_pct",
            "Annual average billing-rate change",
            "Modeled as an annual revenue factor, assuming utilization and demand otherwise remain unchanged.",
            0,
            -90,
            200,
            "percent",
            "%",
            step=0.5,
        ),
        ParameterSpec(
            "current_utilization_pct",
            "Current employee utilization",
            "Illustrative baseline used only to compare the projected utilization level.",
            75,
            10,
            100,
            "percent",
            "%",
            step=1,
        ),
        ParameterSpec(
            "employee_utilization_pct",
            "Projected employee utilization",
            "Applied as a one-time first-year revenue adjustment relative to current utilization.",
            75,
            10,
            100,
            "percent",
            "%",
            step=1,
        ),
        ParameterSpec(
            "employee_cost_change_pct",
            "Annual employee cost change",
            "Applied to the total estimated expense base because employee costs are not separately reported.",
            0,
            -90,
            200,
            "percent",
            "%",
            step=0.5,
        ),
        ParameterSpec(
            "operating_expense_reduction_pct",
            "Annual operating expense reduction",
            "Applied as a reduction to the total estimated expense base; no operating-expense breakdown is available.",
            0,
            0,
            90,
            "percent",
            "%",
            step=0.5,
        ),
        ParameterSpec(
            "additional_investment_inr",
            "Additional investment",
            "Displayed as context only; investment is excluded from profit without financing and depreciation assumptions.",
            0,
            0,
            1_000_000_000_000,
            "currency",
            "INR",
            step=100_000,
        ),
    ),
    "retail": (
        ParameterSpec(
            "customer_growth_pct",
            "Annual customer growth",
            "Modeled as an annual revenue factor, assuming average order value is otherwise unchanged.",
            0,
            -90,
            200,
            "percent",
            "%",
            step=0.5,
        ),
        ParameterSpec(
            "average_order_value_change_pct",
            "Annual average order value change",
            "Modeled as an annual revenue factor, assuming customer count is otherwise unchanged.",
            0,
            -90,
            200,
            "percent",
            "%",
            step=0.5,
        ),
        ParameterSpec(
            "new_stores",
            "Number of new stores",
            "Applied once in the first projection year using the editable illustrative revenue contribution per store.",
            0,
            0,
            500,
            "integer",
            "stores",
            step=1,
        ),
        ParameterSpec(
            "new_store_revenue_uplift_pct",
            "First-year revenue uplift per new store",
            "Illustrative share of current revenue attributed to each new store; adjust or set to zero if unknown.",
            5,
            0,
            100,
            "percent",
            "%",
            step=0.5,
        ),
        ParameterSpec(
            "inventory_cost_change_pct",
            "Annual inventory cost change",
            "Applied to the total estimated expense base because inventory costs are not separately reported.",
            0,
            -90,
            200,
            "percent",
            "%",
            step=0.5,
        ),
        ParameterSpec(
            "operating_expense_reduction_pct",
            "Annual operating expense reduction",
            "Applied as a reduction to the total estimated expense base; no operating-expense breakdown is available.",
            0,
            0,
            90,
            "percent",
            "%",
            step=0.5,
        ),
        ParameterSpec(
            "additional_investment_inr",
            "Additional investment",
            "Displayed as context only; investment is excluded from profit without financing and depreciation assumptions.",
            0,
            0,
            1_000_000_000_000,
            "currency",
            "INR",
            step=100_000,
        ),
    ),
}


def list_industries() -> IndustryListResponse:
    return IndustryListResponse(
        industries=[
            IndustryOption(key=key, label=label, description=description)
            for key, (label, description) in _INDUSTRIES.items()
        ]
    )


def build_parameter_config(
    industry: IndustryKey,
    derived_expense_ratio_pct: float | None,
) -> SimulationParameterConfig:
    label, _ = _INDUSTRIES[industry]
    common = list(_COMMON_PARAMETERS)
    expense_index = next(
        index
        for index, parameter in enumerate(common)
        if parameter.key == "expense_ratio_pct"
    )
    expense_default_source: ParameterDefaultSource = (
        "derived_from_filings"
        if derived_expense_ratio_pct is not None
        else "user_required"
    )
    common[expense_index] = replace(
        common[expense_index],
        default_value=derived_expense_ratio_pct,
        default_source=expense_default_source,
    )
    specs = [*common, *_INDUSTRY_PARAMETERS[industry]]
    return SimulationParameterConfig(
        industry=industry,
        industry_label=label,
        parameters=[
            SimulationParameterDefinition(
                key=parameter.key,
                label=parameter.label,
                description=parameter.description,
                default_value=parameter.default_value,
                minimum=parameter.minimum,
                maximum=parameter.maximum,
                input_type=parameter.input_type,
                unit=parameter.unit,
                required=parameter.required,
                default_source=parameter.default_source,
                step=parameter.step,
            )
            for parameter in specs
        ],
    )


def parameter_specs(industry: IndustryKey) -> tuple[ParameterSpec, ...]:
    return (*_COMMON_PARAMETERS, *_INDUSTRY_PARAMETERS[industry])


def industry_label(industry: IndustryKey) -> str:
    return _INDUSTRIES[industry][0]

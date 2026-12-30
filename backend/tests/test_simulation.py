import asyncio
from dataclasses import replace

import pytest
from httpx import ASGITransport, AsyncClient
from pydantic import ValidationError

from app.main import app
from app.models.simulation import ScenarioAdjustment, SimulationRequest
from app.services.company_pipeline import load_processed_company_data
from app.services.simulation_engine import (
    SimulationValidationError,
    get_parameter_config,
    run_simulation,
)


def _data():
    return load_processed_company_data()


def _parameters(data, industry: str) -> dict[str, float]:
    config = get_parameter_config(industry, data.financials)
    return {
        parameter.key: parameter.default_value
        for parameter in config.parameters
        if parameter.default_value is not None
    }


def test_parameter_config_is_industry_specific_and_expense_default_is_derived():
    data = _data()
    manufacturing = get_parameter_config("manufacturing", data.financials)
    it_services = get_parameter_config("it_services", data.financials)
    retail = get_parameter_config("retail", data.financials)

    manufacturing_keys = {parameter.key for parameter in manufacturing.parameters}
    it_keys = {parameter.key for parameter in it_services.parameters}
    retail_keys = {parameter.key for parameter in retail.parameters}

    assert "production_capacity_increase_pct" in manufacturing_keys
    assert "headcount_increase_pct" in it_keys
    assert "new_stores" in retail_keys
    assert "production_capacity_increase_pct" not in it_keys | retail_keys
    expense = next(
        parameter
        for parameter in manufacturing.parameters
        if parameter.key == "expense_ratio_pct"
    )
    assert expense.default_value == pytest.approx((1 - 102.3 / 1124.6) * 100, abs=0.01)
    assert expense.default_source == "derived_from_filings"


def test_projection_uses_latest_actual_and_keeps_history_separate():
    data = _data()
    parameters = _parameters(data, "manufacturing")
    parameters["expected_revenue_growth_pct"] = 0
    result = run_simulation(
        data,
        "manufacturing",
        1,
        parameters,
    )

    assert result.latest_actual.financial_year == "2024-25"
    assert result.latest_actual.revenue_inr_lakh == pytest.approx(1124.6)
    assert result.latest_actual.profit_inr_lakh == pytest.approx(102.3)
    assert result.projections[0].financial_year == "2025-26"
    assert result.projections[0].data_type == "projected"
    assert result.projections[0].revenue_inr_lakh == pytest.approx(1124.6)
    assert result.projections[0].estimated_profit_inr_lakh == pytest.approx(102.3)
    missing = next(
        year for year in result.historical if year.financial_year == "2020-21"
    )
    assert missing.data_type == "missing"
    assert missing.revenue_inr_lakh is None
    assert missing.profit_inr_lakh is None
    assert all(year.data_type == "projected" for year in result.projections)
    assert result.is_fictional is True
    assert any("expense breakdown" in warning for warning in result.warnings)


def test_industry_parameters_change_projection_deterministically():
    data = _data()
    parameters = _parameters(data, "manufacturing")
    parameters["expected_revenue_growth_pct"] = 0
    parameters["production_capacity_increase_pct"] = 10
    result = run_simulation(data, "manufacturing", 1, parameters)

    assert result.projections[0].revenue_inr_lakh == pytest.approx(1237.06)
    assert result.projections[0].estimated_profit_inr_lakh == pytest.approx(112.53)
    assert result.projections[0].revenue_growth_pct == pytest.approx(10)


def test_it_utilization_and_retail_store_uplift_apply_once():
    data = _data()
    it_parameters = _parameters(data, "it_services")
    it_parameters["expected_revenue_growth_pct"] = 0
    it_parameters["employee_utilization_pct"] = 90
    it_result = run_simulation(data, "it_services", 3, it_parameters)
    assert it_result.projections[0].revenue_inr_lakh == pytest.approx(1349.52)
    assert it_result.projections[1].revenue_inr_lakh == pytest.approx(1349.52)
    assert it_result.projections[2].revenue_inr_lakh == pytest.approx(1349.52)

    retail_parameters = _parameters(data, "retail")
    retail_parameters["expected_revenue_growth_pct"] = 0
    retail_parameters["new_stores"] = 2
    retail_result = run_simulation(data, "retail", 3, retail_parameters)
    assert retail_result.projections[0].revenue_inr_lakh == pytest.approx(1237.06)
    assert retail_result.projections[1].revenue_inr_lakh == pytest.approx(1237.06)
    assert retail_result.projections[2].revenue_inr_lakh == pytest.approx(1237.06)


def test_missing_expense_default_requires_user_assumption():
    data = _data()
    periods = [
        period.model_copy(update={"profit_inr_lakh": None})
        if period.financial_year == "2024-25"
        else period
        for period in data.financials.periods
    ]
    financials = data.financials.model_copy(update={"periods": periods})
    modified_data = replace(data, financials=financials)

    config = get_parameter_config("manufacturing", financials)
    expense_ratio = next(
        parameter
        for parameter in config.parameters
        if parameter.key == "expense_ratio_pct"
    )
    assert expense_ratio.default_value is None
    with pytest.raises(SimulationValidationError, match="expense ratio is required"):
        run_simulation(modified_data, "manufacturing", 1, {})


def test_missing_or_nonpositive_historical_revenue_is_not_treated_as_zero():
    data = _data()
    no_history = replace(
        data,
        financials=data.financials.model_copy(update={"periods": []}),
    )
    with pytest.raises(SimulationValidationError, match="positive reported revenue"):
        run_simulation(no_history, "manufacturing", 1, {})


def test_parameter_ranges_and_integer_inputs_are_validated():
    data = _data()
    parameters = _parameters(data, "retail")
    parameters["new_stores"] = 1.5
    with pytest.raises(SimulationValidationError, match="whole number"):
        run_simulation(data, "retail", 1, parameters)

    parameters["new_stores"] = 0
    parameters["expected_revenue_growth_pct"] = 201
    with pytest.raises(SimulationValidationError, match="between -90 and 200"):
        run_simulation(data, "retail", 1, parameters)


def test_combined_industry_drivers_cannot_exceed_growth_safety_limit():
    data = _data()
    parameters = _parameters(data, "manufacturing")
    parameters["expected_revenue_growth_pct"] = 200
    parameters["production_capacity_increase_pct"] = 200
    parameters["selling_price_change_pct"] = 200

    with pytest.raises(SimulationValidationError, match="500% maximum"):
        run_simulation(data, "manufacturing", 1, parameters)


def test_nonfinite_parameter_and_scenario_values_are_rejected():
    with pytest.raises(ValidationError, match="finite numeric value"):
        SimulationRequest(
            industry="manufacturing",
            parameters={"expected_revenue_growth_pct": float("nan")},
        )
    with pytest.raises(ValidationError, match="finite numbers"):
        ScenarioAdjustment(
            name="moderate",
            revenue_growth_adjustment_pct=float("nan"),
            expense_change_pct=0,
        )


def test_scenario_comparison_applies_distinct_editable_assumptions():
    data = _data()
    parameters = _parameters(data, "manufacturing")
    scenarios = {
        "conservative": (-5, 10),
        "moderate": (0, 0),
        "optimistic": (5, -5),
    }
    results = {
        name: run_simulation(
            data,
            "manufacturing",
            3,
            parameters,
            scenario=ScenarioAdjustment(
                name=name,
                revenue_growth_adjustment_pct=adjustment[0],
                expense_change_pct=adjustment[1],
            ),
        )
        for name, adjustment in scenarios.items()
    }
    final_revenue = {
        name: result.projections[-1].revenue_inr_lakh
        for name, result in results.items()
    }
    final_profit = {
        name: result.projections[-1].estimated_profit_inr_lakh
        for name, result in results.items()
    }

    assert (
        final_revenue["conservative"]
        < final_revenue["moderate"]
        < final_revenue["optimistic"]
    )
    assert (
        final_profit["conservative"]
        < final_profit["moderate"]
        < final_profit["optimistic"]
    )


async def _request(method: str, path: str, **kwargs):
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test",
    ) as client:
        return await client.request(method, path, **kwargs)


def test_simulation_api_industries_config_run_compare_and_validation():
    data = _data()
    industries = asyncio.run(_request("GET", "/api/simulation/industries"))
    assert industries.status_code == 200
    assert {item["key"] for item in industries.json()["industries"]} == {
        "manufacturing",
        "it_services",
        "retail",
    }

    config = asyncio.run(
        _request("GET", "/api/simulation/parameters/manufacturing")
    )
    assert config.status_code == 200
    parameters = {
        parameter["key"]: parameter["default_value"]
        for parameter in config.json()["parameters"]
        if parameter["default_value"] is not None
    }

    run = asyncio.run(
        _request(
            "POST",
            "/api/simulation/run",
            json={
                "industry": "manufacturing",
                "projection_years": 1,
                "parameters": parameters,
            },
        )
    )
    assert run.status_code == 200
    assert run.json()["projections"][0]["data_type"] == "projected"
    assert run.json()["latest_actual"]["financial_year"] == "2024-25"

    compare = asyncio.run(
        _request(
            "POST",
            "/api/simulation/compare",
            json={
                "industry": "manufacturing",
                "projection_years": 1,
                "parameters": parameters,
                "scenarios": [
                    {
                        "name": "conservative",
                        "revenue_growth_adjustment_pct": -5,
                        "expense_change_pct": 10,
                    },
                    {
                        "name": "moderate",
                        "revenue_growth_adjustment_pct": 0,
                        "expense_change_pct": 0,
                    },
                    {
                        "name": "optimistic",
                        "revenue_growth_adjustment_pct": 5,
                        "expense_change_pct": -5,
                    },
                ],
            },
        )
    )
    assert compare.status_code == 200
    assert len(compare.json()["scenarios"]) == 3

    unsupported = asyncio.run(
        _request("GET", "/api/simulation/parameters/healthcare")
    )
    assert unsupported.status_code == 404

    invalid_parameters = _parameters(data, "manufacturing")
    invalid_parameters["expected_revenue_growth_pct"] = 201
    invalid = asyncio.run(
        _request(
            "POST",
            "/api/simulation/run",
            json={
                "industry": "manufacturing",
                "projection_years": 1,
                "parameters": invalid_parameters,
            },
        )
    )
    assert invalid.status_code == 422
    assert "between -90 and 200" in invalid.json()["detail"]

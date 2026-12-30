from fastapi import APIRouter, HTTPException

from app.models.simulation import (
    IndustryListResponse,
    ScenarioCompareRequest,
    ScenarioCompareResponse,
    ScenarioResult,
    SimulationParameterConfig,
    SimulationRequest,
    SimulationResponse,
)
from app.services.company_pipeline import load_processed_company_data
from app.services.simulation_config import list_industries
from app.services.simulation_engine import (
    SimulationValidationError,
    UnsupportedIndustryError,
    get_parameter_config,
    run_simulation,
    scenario_label,
)

router = APIRouter(prefix="/simulation", tags=["simulation"])


@router.get("/industries", response_model=IndustryListResponse)
async def get_industries() -> IndustryListResponse:
    return list_industries()


@router.get(
    "/parameters/{industry}",
    response_model=SimulationParameterConfig,
)
async def get_parameters(industry: str) -> SimulationParameterConfig:
    data = load_processed_company_data()
    try:
        return get_parameter_config(industry, data.financials)
    except UnsupportedIndustryError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@router.post("/run", response_model=SimulationResponse)
async def post_simulation(request: SimulationRequest) -> SimulationResponse:
    data = load_processed_company_data()
    try:
        return run_simulation(
            data,
            request.industry,
            request.projection_years,
            request.parameters,
        )
    except SimulationValidationError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error


@router.post("/compare", response_model=ScenarioCompareResponse)
async def compare_scenarios(
    request: ScenarioCompareRequest,
) -> ScenarioCompareResponse:
    data = load_processed_company_data()
    try:
        results = [
            ScenarioResult(
                name=scenario.name,
                label=scenario_label(scenario.name),
                revenue_growth_adjustment_pct=scenario.revenue_growth_adjustment_pct,
                expense_change_pct=scenario.expense_change_pct,
                result=run_simulation(
                    data,
                    request.industry,
                    request.projection_years,
                    request.parameters,
                    scenario,
                ),
            )
            for scenario in request.scenarios
        ]
    except SimulationValidationError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    return ScenarioCompareResponse(
        company=data.source.company,
        industry=request.industry,
        industry_label=results[0].result.industry_label,
        projection_years=request.projection_years,
        scenarios=results,
    )

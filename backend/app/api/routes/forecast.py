from fastapi import APIRouter, HTTPException, Query, status

from app.models.forecast import ForecastPerformanceResponse
from app.services.company_pipeline import load_processed_company_data
from app.services.forecast_service import (
    ForecastRunNotFoundError,
    ForecastUnavailableError,
    generate_forecast_snapshot,
    get_forecast_database_path,
    get_forecast_performance,
)

router = APIRouter(prefix="/forecast-performance", tags=["forecast performance"])


@router.get("", response_model=ForecastPerformanceResponse)
async def get_performance(
    run_id: str | None = Query(default=None, min_length=1, max_length=64),
) -> ForecastPerformanceResponse:
    financials = load_processed_company_data().financials
    try:
        return get_forecast_performance(
            financials,
            run_id,
            get_forecast_database_path(),
        )
    except ForecastRunNotFoundError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@router.post(
    "/generate",
    response_model=ForecastPerformanceResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_forecast() -> ForecastPerformanceResponse:
    financials = load_processed_company_data().financials
    try:
        return generate_forecast_snapshot(
            financials,
            get_forecast_database_path(),
        )
    except ForecastUnavailableError as error:
        raise HTTPException(status_code=409, detail=str(error)) from error

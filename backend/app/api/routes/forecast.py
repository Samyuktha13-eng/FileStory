from fastapi import APIRouter, HTTPException, Query, status

from app.models.forecast import ForecastPerformanceResponse
from app.services.company_pipeline import load_processed_company_data
from app.services.forecast_database import ForecastStorageError
from app.services.forecast_service import (
    ForecastRunNotFoundError,
    ForecastUnavailableError,
    get_forecast_database_path,
    get_forecast_database_url,
    generate_forecast_snapshot,
    get_forecast_performance,
)

router = APIRouter(prefix="/forecast-performance", tags=["forecast performance"])


@router.get("", response_model=ForecastPerformanceResponse)
async def get_performance(
    run_id: str | None = Query(default=None, min_length=1, max_length=64),
) -> ForecastPerformanceResponse:
    financials = load_processed_company_data().financials
    try:
        database_url = get_forecast_database_url()
        return get_forecast_performance(
            financials,
            run_id,
            None if database_url else get_forecast_database_path(),
            database_url,
        )
    except ForecastRunNotFoundError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error
    except ForecastStorageError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error


@router.post(
    "/generate",
    response_model=ForecastPerformanceResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_forecast() -> ForecastPerformanceResponse:
    financials = load_processed_company_data().financials
    try:
        database_url = get_forecast_database_url()
        return generate_forecast_snapshot(
            financials,
            None if database_url else get_forecast_database_path(),
            database_url,
        )
    except ForecastUnavailableError as error:
        raise HTTPException(status_code=409, detail=str(error)) from error
    except ForecastStorageError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error

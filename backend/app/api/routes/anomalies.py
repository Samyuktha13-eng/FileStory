from fastapi import APIRouter

from app.models.anomaly import AnomaliesResponse
from app.services.company_pipeline import load_processed_company_data

router = APIRouter(tags=["anomalies"])


@router.get("/anomalies", response_model=AnomaliesResponse)
async def get_anomalies() -> AnomaliesResponse:
    data = load_processed_company_data()
    return AnomaliesResponse(company=data.source.company, anomalies=data.anomalies)

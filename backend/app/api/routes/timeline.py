from fastapi import APIRouter

from app.models.timeline import TimelineResponse
from app.services.company_pipeline import load_processed_company_data

router = APIRouter(tags=["timeline"])


@router.get("/timeline", response_model=TimelineResponse)
async def get_timeline() -> TimelineResponse:
    data = load_processed_company_data()
    return TimelineResponse(company=data.source.company, events=data.timeline)

from fastapi import APIRouter

from app.models.filing import FilingsResponse
from app.services.company_pipeline import load_processed_company_data

router = APIRouter(tags=["filings"])


@router.get("/filings", response_model=FilingsResponse)
async def get_filings() -> FilingsResponse:
    data = load_processed_company_data()
    return FilingsResponse(company=data.source.company, filings=data.filings)

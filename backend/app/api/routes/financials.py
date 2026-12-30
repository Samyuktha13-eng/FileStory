from fastapi import APIRouter

from app.models.financial import FinancialAnalysisResponse
from app.services.company_pipeline import load_processed_company_data

router = APIRouter(tags=["financials"])


@router.get("/financials", response_model=FinancialAnalysisResponse)
async def get_financials() -> FinancialAnalysisResponse:
    return load_processed_company_data().financials

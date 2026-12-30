from fastapi import APIRouter

from app.models.company import CompanyResponse
from app.services.company_pipeline import load_processed_company_data

router = APIRouter(tags=["company"])


@router.get("/company", response_model=CompanyResponse)
async def get_company() -> CompanyResponse:
    data = load_processed_company_data()
    note = data.source.note
    note_text = note.casefold() if note else ""
    incorporation = next(
        (filing for filing in data.filings if filing.form.casefold() == "incorporation"),
        None,
    )
    return CompanyResponse(
        company=data.source.company,
        note=note,
        is_fictional="made up" in note_text or "fictional" in note_text,
        incorporation_date=incorporation.filed_date if incorporation else None,
        original_filing_count=len(data.filings),
        duplicate_filing_count=sum(filing.is_duplicate for filing in data.filings),
        revised_filing_count=sum(filing.is_revised for filing in data.filings),
        financial_year_count=len(data.financials.periods),
        missing_financial_years=data.financials.missing_financial_years,
    )

from app.models.chat import EvidenceReference
from app.models.filing import NormalizedFiling


def build_evidence_references(
    filing_ids: list[str],
    filings: list[NormalizedFiling],
) -> list[EvidenceReference]:
    filings_by_id = {filing.id: filing for filing in filings}
    references: list[EvidenceReference] = []
    for filing_id in dict.fromkeys(filing_ids):
        filing = filings_by_id.get(filing_id)
        if filing is None:
            continue
        detail = filing.financial_year or filing.filed_date
        references.append(
            EvidenceReference(
                filing_id=filing.id,
                label=f"{filing.form} · {detail}",
            )
        )
    return references


from collections import defaultdict

from app.models.filing import NormalizedFiling


def apply_revision_policy(filings: list[NormalizedFiling]) -> list[NormalizedFiling]:
    """Choose the latest explicit revision for a year and retain its audit history."""
    accounts_by_year: dict[str, list[NormalizedFiling]] = defaultdict(list)
    for filing in filings:
        if (
            filing.form.casefold() == "accounts"
            and filing.financial_year
            and not filing.is_duplicate
        ):
            accounts_by_year[filing.financial_year].append(filing)

    primary_index_by_year: dict[str, int] = {}
    revised_indexes: set[int] = set()

    for year_filings in accounts_by_year.values():
        explicit_revisions = [
            filing
            for filing in year_filings
            if "revised" in str(filing.original_record.get("note", "")).casefold()
            or filing.original_record.get("revised") is True
        ]
        candidates = explicit_revisions or year_filings
        primary = max(candidates, key=lambda filing: (filing.filed_date, filing.record_index))
        primary_index_by_year[primary.financial_year or ""] = primary.record_index
        if explicit_revisions:
            revised_indexes.update(filing.record_index for filing in explicit_revisions)
    annotated: list[NormalizedFiling] = []
    for filing in filings:
        if filing.form.casefold() != "accounts":
            annotated.append(filing)
            continue
        if filing.is_duplicate:
            annotated.append(
                filing.model_copy(
                    update={
                        "is_primary_financial": False,
                        "revision_status": "superseded",
                    }
                )
            )
            continue

        is_primary = primary_index_by_year.get(filing.financial_year or "") == filing.record_index
        status = (
            "revised"
            if filing.record_index in revised_indexes and is_primary
            else "primary"
            if is_primary
            else "superseded"
        )
        annotated.append(
            filing.model_copy(
                update={
                    "is_primary_financial": is_primary,
                    "is_revised": filing.record_index in revised_indexes,
                    "revision_status": status,
                }
            )
        )

    return annotated

import json
from typing import Any

from app.models.filing import NormalizedFiling


def _fingerprint(filing: NormalizedFiling) -> str:
    canonical_record: dict[str, Any] = dict(filing.original_record)
    canonical_record["filed"] = filing.filed_date
    return json.dumps(canonical_record, sort_keys=True, ensure_ascii=False, separators=(",", ":"))


def detect_duplicates(filings: list[NormalizedFiling]) -> list[NormalizedFiling]:
    """Mark exact semantic duplicates; retain every filing and its source index."""
    first_seen: dict[str, int] = {}
    annotated: list[NormalizedFiling] = []

    for filing in filings:
        fingerprint = _fingerprint(filing)
        first_index = first_seen.get(fingerprint)
        if first_index is None:
            first_seen[fingerprint] = filing.record_index
            annotated.append(filing)
            continue
        annotated.append(
            filing.model_copy(
                update={
                    "is_duplicate": True,
                    "duplicate_of_record_index": first_index,
                    "is_primary_financial": False if filing.form.casefold() == "accounts" else None,
                }
            )
        )

    return annotated

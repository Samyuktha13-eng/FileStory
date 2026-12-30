import json
from pathlib import Path
from typing import Any

from app.models.filing import FilingDataset


DEFAULT_FILINGS_PATH = Path(__file__).resolve().parents[2] / "data" / "filings.json"


def load_original_filings(path: str | Path | None = None) -> FilingDataset:
    """Load and structurally validate the source while retaining each raw record."""
    source_path = Path(path) if path is not None else DEFAULT_FILINGS_PATH
    with source_path.open("r", encoding="utf-8") as source:
        payload: Any = json.load(source)
    return FilingDataset.model_validate(payload)

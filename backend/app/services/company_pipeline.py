from dataclasses import dataclass
from pathlib import Path

from app.models.anomaly import Anomaly
from app.models.financial import FinancialAnalysisResponse
from app.models.filing import FilingDataset, NormalizedFiling
from app.models.timeline import TimelineEvent
from app.services.anomaly_detector import detect_anomalies
from app.services.data_loader import load_original_filings
from app.services.data_normalizer import normalize_filings
from app.services.duplicate_detector import detect_duplicates
from app.services.financial_analyzer import analyze_financials
from app.services.revision_handler import apply_revision_policy
from app.services.timeline_builder import build_timeline


@dataclass(frozen=True)
class ProcessedCompanyData:
    source: FilingDataset
    filings: list[NormalizedFiling]
    financials: FinancialAnalysisResponse
    anomalies: list[Anomaly]
    timeline: list[TimelineEvent]


def process_dataset(source: FilingDataset) -> ProcessedCompanyData:
    filings = normalize_filings(source.filings)
    filings = detect_duplicates(filings)
    filings = apply_revision_policy(filings)
    financials = analyze_financials(source.company, filings)
    anomalies = detect_anomalies(filings, financials)
    timeline = build_timeline(filings)
    return ProcessedCompanyData(
        source=source,
        filings=filings,
        financials=financials,
        anomalies=anomalies,
        timeline=timeline,
    )


def load_processed_company_data(
    path: str | Path | None = None,
) -> ProcessedCompanyData:
    return process_dataset(load_original_filings(path))

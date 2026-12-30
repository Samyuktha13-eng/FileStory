from app.models.filing import NormalizedFiling
from app.models.timeline import TimelineEvent


def _event_description(filing: NormalizedFiling) -> str:
    original = filing.original_record
    form = filing.form.casefold()

    if form == "incorporation":
        directors = original.get("directors")
        suffix = f" Initial directors recorded: {', '.join(directors)}." if directors else ""
        return f"Company incorporation recorded.{suffix}"
    if form == "director joined":
        return f"Director joined: {original.get('name', 'Name not provided')}."
    if form == "director left":
        return f"Director left: {original.get('name', 'Name not provided')}."
    if form == "share allotment":
        return (
            f"Share allotment recorded: {original.get('shares', 'unspecified')} shares; "
            f"amount raised (INR): {original.get('raised_inr', 'not provided')}."
        )
    if form in {"loan registered", "loan repaid"}:
        action = "registered" if form == "loan registered" else "repaid"
        return (
            f"Loan {action} filing recorded for {original.get('lender', 'lender not provided')}; "
            f"reported amount (INR): {original.get('amount_inr', 'not provided')}."
        )
    if form == "annual return":
        suffix = (
            f" Shareholder count reported: {original['shareholders']}."
            if "shareholders" in original
            else ""
        )
        return f"Annual return filed for FY {filing.financial_year}.{suffix}"
    if form == "accounts":
        suffix = " (revised filing)." if filing.is_revised else ""
        return f"Accounts filed for FY {filing.financial_year}.{suffix}"
    return f"{filing.form} filing recorded."


def build_timeline(filings: list[NormalizedFiling]) -> list[TimelineEvent]:
    events = [
        TimelineEvent(
            filed_date=filing.filed_date,
            filing_id=filing.id,
            form=filing.form,
            financial_year=filing.financial_year,
            title=(
                f"{filing.form} · FY {filing.financial_year}"
                if filing.financial_year
                else filing.form
            ),
            description=_event_description(filing),
            original_record=filing.original_record,
        )
        for filing in filings
    ]
    return sorted(events, key=lambda event: (event.filed_date, event.filing_id))

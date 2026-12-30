import type { Filing } from "../../types/filing";

export default function FilingDetails({ filing }: { filing: Filing }) {
  return (
    <details className="mt-2">
      <summary className="w-fit cursor-pointer text-[10px] font-semibold text-[var(--accent)] hover:underline">
        View original record & normalized values
      </summary>
      <div className="mt-2 grid gap-3 rounded-lg border border-[var(--line)] bg-[var(--surface-raised)] p-3 lg:grid-cols-2">
        <div>
          <h4 className="mb-1 text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">
            Original filing · preserved
          </h4>
          <pre className="max-h-52 overflow-auto whitespace-pre-wrap break-all text-[10px] leading-relaxed text-[var(--text)]">
            {JSON.stringify(filing.original_record, null, 2)}
          </pre>
        </div>
        {filing.financials && (
          <div>
            <h4 className="mb-1 text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">
              Normalized financials · INR lakh
            </h4>
            <pre className="max-h-52 overflow-auto whitespace-pre-wrap break-all text-[10px] leading-relaxed text-[var(--text)]">
              {JSON.stringify(filing.financials, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </details>
  );
}

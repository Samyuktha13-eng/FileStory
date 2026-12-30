import { Link } from "react-router-dom";
import { FileSearch } from "lucide-react";
import type { EvidenceReference } from "../../types/ai";

interface EvidencePanelProps {
  references: EvidenceReference[];
}

export default function EvidencePanel({ references }: EvidencePanelProps) {
  if (!references.length) return null;
  return (
    <aside
      aria-label="Supporting filing evidence"
      className="mt-4 border-t border-[var(--line)] pt-3"
    >
      <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
        <FileSearch size={13} />
        Filing evidence
      </p>
      <ul className="flex flex-wrap gap-2">
        {references.map((reference) => (
          <li key={reference.filing_id}>
            <Link
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--surface-raised)] px-2.5 py-1.5 text-[10px] font-bold text-[var(--accent-strong)] transition hover:border-[var(--accent)]"
              title={reference.label}
              to={`/filings?search=${encodeURIComponent(reference.filing_id)}`}
            >
              {reference.filing_id}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}


import {
  BadgeIndianRupee,
  Building2,
  FileText,
  Landmark,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Filing } from "../../types/filing";
import type { TimelineEvent as TimelineEventData } from "../../types/timeline";
import { formatDate } from "../../utils/formatDate";

interface TimelineEventProps {
  event: TimelineEventData;
  filing?: Filing;
  isLast: boolean;
}

function getIcon(form: string): LucideIcon {
  const normalized = form.toLowerCase();
  if (normalized === "incorporation") return Building2;
  if (normalized.includes("director")) return Users;
  if (normalized.includes("loan")) return Landmark;
  if (normalized.includes("share")) return BadgeIndianRupee;
  return FileText;
}

export default function TimelineEvent({ event, filing, isLast }: TimelineEventProps) {
  const Icon = getIcon(event.form);
  return (
    <article className="relative grid grid-cols-[34px_minmax(0,1fr)] gap-3 sm:grid-cols-[42px_minmax(0,1fr)] sm:gap-4">
      <div className="relative flex justify-center">
        <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--accent)] shadow-sm sm:h-9 sm:w-9">
          <Icon size={16} />
        </span>
        {!isLast && <span className="absolute bottom-[-16px] top-8 w-px bg-[var(--line)] sm:top-9" />}
      </div>
      <div className="panel mb-4 min-w-0 p-4 transition hover:border-[var(--accent)]/40 sm:p-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-[var(--text)]">{event.title}</h3>
              {filing?.is_revised && <Badge label="Revised filing" tone="purple" />}
              {filing?.is_duplicate && <Badge label="Duplicate · retained" tone="amber" />}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">{event.description}</p>
          </div>
          <span className="shrink-0 text-[10px] font-medium text-[var(--muted)]">{formatDate(event.filed_date)}</span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-3">
          <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">Source</span>
          <Link
            className="rounded-md bg-[var(--accent-soft)] px-2 py-1 text-[10px] font-bold text-[var(--accent-strong)] hover:underline"
            to={`/filings?search=${encodeURIComponent(event.filing_id)}`}
          >
            {event.filing_id}
          </Link>
          {filing?.revision_status === "revised" && (
            <span className="text-[10px] text-[var(--muted)]">
              Primary record · original {filing.financial_year ? "version retained in filings" : "filing retained"}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

function Badge({ label, tone }: { label: string; tone: "purple" | "amber" }) {
  const colors = tone === "purple"
    ? "bg-[var(--surface-tinted)] text-[var(--purple)]"
    : "bg-[var(--warning-soft)] text-[var(--warning)]";
  return <span className={`rounded-full px-2 py-1 text-[9px] font-bold ${colors}`}>{label}</span>;
}

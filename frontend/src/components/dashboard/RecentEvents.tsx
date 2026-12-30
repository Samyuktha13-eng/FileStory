import { ArrowRight, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import type { TimelineEvent } from "../../types/timeline";
import { formatDate } from "../../utils/formatDate";

interface RecentEventsProps {
  events: TimelineEvent[];
  limit?: number;
}

export default function RecentEvents({ events, limit = 5 }: RecentEventsProps) {
  const recent = [...events].sort((left, right) => right.filed_date.localeCompare(left.filed_date)).slice(0, limit);

  return (
    <section className="panel overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-sm font-bold text-[var(--text)]">Recent filing activity</h2>
          <p className="mt-1 text-[11px] text-[var(--muted)]">Events from the original company records</p>
        </div>
        <Link className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline" to="/story">
          Full story <ArrowRight size={14} />
        </Link>
      </div>
      <div className="divide-y divide-[var(--line)]">
        {recent.map((event, index) => (
          <article key={`${event.filing_id}-${event.filed_date}-${index}`} className="flex gap-3 px-5 py-4 sm:px-6">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-raised)] text-[var(--accent)]">
              <Clock3 size={15} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h3 className="text-xs font-semibold text-[var(--text)]">{event.title}</h3>
                <span className="text-[10px] text-[var(--muted)]">{formatDate(event.filed_date)}</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted)]">{event.description}</p>
            </div>
            <Link
              aria-label={`View filing ${event.filing_id}`}
              className="self-center rounded-md bg-[var(--accent-soft)] px-2 py-1 text-[10px] font-bold text-[var(--accent-strong)] hover:underline"
              to={`/filings?search=${encodeURIComponent(event.filing_id)}`}
            >
              {event.filing_id}
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

import { useMemo, useState } from "react";
import type { Filing } from "../../types/filing";
import type { TimelineEvent as TimelineEventData } from "../../types/timeline";
import { filingMatchesEvent } from "../../utils/calculations";
import EmptyState from "../common/EmptyState";
import TimelineEvent from "./TimelineEvent";

type EventFilter = "all" | "accounts" | "leadership" | "corporate";

interface CompanyTimelineProps {
  events: TimelineEventData[];
  filings: Filing[];
}

const filters: { label: string; value: EventFilter }[] = [
  { label: "All events", value: "all" },
  { label: "Accounts & returns", value: "accounts" },
  { label: "Leadership", value: "leadership" },
  { label: "Corporate actions", value: "corporate" },
];

function eventGroup(form: string): EventFilter {
  const normalized = form.toLowerCase();
  if (normalized === "accounts" || normalized === "annual return") return "accounts";
  if (normalized.includes("director")) return "leadership";
  return "corporate";
}

export default function CompanyTimeline({ events, filings }: CompanyTimelineProps) {
  const [filter, setFilter] = useState<EventFilter>("all");
  const visibleEvents = useMemo(
    () => events.filter((event) => filter === "all" || eventGroup(event.form) === filter),
    [events, filter],
  );

  return (
    <section>
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-[var(--text)]">Filing timeline</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Chronological events, sourced to original filing IDs.
          </p>
        </div>
        <div aria-label="Filter timeline events" className="nav-scroll flex gap-1.5 overflow-x-auto" role="group">
          {filters.map(({ label, value }) => (
            <button
              key={value}
              aria-pressed={filter === value}
              className={`shrink-0 rounded-lg px-3 py-2 text-[10px] font-semibold transition ${
                filter === value
                  ? "bg-[var(--accent)] text-white"
                  : "border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
              }`}
              onClick={() => setFilter(value)}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {visibleEvents.length ? (
        <div>
          {visibleEvents.map((event, index) => (
            <TimelineEvent
              key={`${event.filing_id}-${event.original_record.filed}-${index}`}
              event={event}
              filing={filings.find((item) => filingMatchesEvent(item, event))}
              isLast={index === visibleEvents.length - 1}
            />
          ))}
        </div>
      ) : (
        <EmptyState title="No events in this category" description="Choose another timeline filter to see more filings." />
      )}
    </section>
  );
}

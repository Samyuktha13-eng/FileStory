import { ArrowUpRight, BadgeIndianRupee, Landmark, UsersRound, type LucideIcon } from "lucide-react";
import type { Filing } from "../../types/filing";
import { formatInr } from "../../utils/formatCurrency";

interface CompanyOverviewProps {
  filings: Filing[];
}

export default function CompanyOverview({ filings }: CompanyOverviewProps) {
  const incorporation = filings.find((filing) => filing.form.toLowerCase() === "incorporation");
  const latestReturn = [...filings]
    .filter((filing) => filing.form.toLowerCase() === "annual return")
    .sort((left, right) => right.filed_date.localeCompare(left.filed_date))[0];
  const allotment = filings.find((filing) => filing.form.toLowerCase() === "share allotment");
  const initialCapital = incorporation?.original_record.capital_inr;
  const shareholders = latestReturn?.original_record.shareholders;

  return (
    <section className="panel p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
            At a glance
          </p>
          <h2 className="mt-1 text-lg font-bold tracking-[-0.035em] text-[var(--text)]">
            Company record highlights
          </h2>
        </div>
        <span className="hidden rounded-full bg-[var(--surface-raised)] px-3 py-1.5 text-[10px] font-semibold text-[var(--muted)] sm:block">
          Source: supplied filings
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Fact
          icon={Landmark}
          label="Initial capital recorded"
          value={typeof initialCapital === "number" ? formatInr(initialCapital) : "Not reported"}
        />
        <Fact
          icon={UsersRound}
          label="Shareholders · latest annual return"
          value={typeof shareholders === "number" ? `${shareholders} recorded` : "Not reported"}
        />
        <Fact
          icon={BadgeIndianRupee}
          label="Share allotment"
          value={
            allotment && typeof allotment.original_record.raised_inr === "number"
              ? formatInr(allotment.original_record.raised_inr)
              : "Not reported"
          }
          detail={allotment ? `Filing ${allotment.id}` : undefined}
        />
      </div>
    </section>
  );
}

function Fact({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <article className="panel-subtle flex min-w-0 items-center gap-3 p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] text-[var(--accent)] shadow-sm">
        <Icon size={18} />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold leading-snug text-[var(--muted)]">{label}</p>
        <p className="mt-1 truncate text-sm font-bold text-[var(--text)]">{value}</p>
        {detail && (
          <p className="mt-1 inline-flex items-center gap-0.5 text-[10px] text-[var(--muted)]">
            {detail} <ArrowUpRight size={11} />
          </p>
        )}
      </div>
    </article>
  );
}

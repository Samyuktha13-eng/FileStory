import CountUp from "react-countup";
import { useReducedMotion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: number | null;
  icon: LucideIcon;
  detail?: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  tone?: "blue" | "purple" | "green" | "amber";
}

const tones = {
  blue: "bg-[var(--accent-soft)] text-[var(--accent)]",
  purple: "bg-[color-mix(in_srgb,var(--purple)_14%,transparent)] text-[var(--purple)]",
  green: "bg-[var(--positive-soft)] text-[var(--positive)]",
  amber: "bg-[var(--warning-soft)] text-[var(--warning)]",
};

export default function StatCard({
  label,
  value,
  icon: Icon,
  detail,
  prefix = "",
  suffix = "",
  decimals = 0,
  tone = "blue",
}: StatCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <article className="panel min-w-0 p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)] sm:text-xs">
          {label}
        </p>
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon size={17} strokeWidth={1.9} />
        </span>
      </div>
      <p className="mt-5 truncate text-[clamp(1.25rem,2.4vw,1.8rem)] font-bold tracking-[-0.055em] text-[var(--text)]">
        {value === null ? (
          "—"
        ) : (
          <CountUp
            decimal="."
            decimals={decimals}
            duration={reduceMotion ? 0 : 1.1}
            end={Math.abs(value)}
            prefix={`${value < 0 ? "−" : ""}${prefix}`}
            separator=","
            suffix={suffix}
          />
        )}
      </p>
      {detail && <p className="mt-2 truncate text-xs text-[var(--muted)]">{detail}</p>}
    </article>
  );
}

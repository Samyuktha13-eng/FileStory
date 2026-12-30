import { Inbox } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
}

export default function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="panel flex flex-col items-center px-5 py-10 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--surface-raised)] text-[var(--muted)]">
        <Inbox size={20} />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-[var(--text)]">{title}</h3>
      <p className="mt-1 text-xs text-[var(--muted)]">{description}</p>
    </div>
  );
}

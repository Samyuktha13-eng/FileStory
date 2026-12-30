import { LoaderCircle } from "lucide-react";

interface LoadingProps {
  message?: string;
}

export default function Loading({ message = "Loading company filings…" }: LoadingProps) {
  return (
    <div aria-live="polite" className="flex min-h-[300px] flex-col items-center justify-center gap-3 text-sm text-[var(--muted)]" role="status">
      <LoaderCircle className="animate-spin text-[var(--accent)]" size={25} />
      <span>{message}</span>
    </div>
  );
}

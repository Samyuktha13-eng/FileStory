import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="panel mx-auto flex max-w-xl flex-col items-center px-6 py-10 text-center" role="alert">
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--negative-soft)] text-[var(--negative)]">
        <AlertCircle size={23} />
      </span>
      <h2 className="text-base font-semibold text-[var(--text)]">Couldn’t load company records</h2>
      <p className="mt-2 max-w-md break-words text-sm leading-relaxed text-[var(--muted)]">{message}</p>
      {onRetry && (
        <button
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
          onClick={onRetry}
          type="button"
        >
          <RefreshCw size={15} />
          Retry connection
        </button>
      )}
    </div>
  );
}

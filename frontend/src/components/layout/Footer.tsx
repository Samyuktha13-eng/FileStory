import { ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-10 flex flex-col gap-2 border-t border-[var(--line)] py-5 text-[11px] text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
      <span>FileStory · Company filings, made understandable</span>
      <span className="inline-flex items-center gap-1.5">
        <ShieldCheck size={13} />
        Fictional demonstration data · Source filing IDs preserved
      </span>
    </footer>
  );
}

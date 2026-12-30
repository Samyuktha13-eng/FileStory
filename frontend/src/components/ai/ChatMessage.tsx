import { Link } from "react-router-dom";
import type { AIMessage } from "../../types/ai";
import AIResponseMarkdown from "./AIResponseMarkdown";
import EvidencePanel from "./EvidencePanel";

interface ChatMessageProps {
  message: AIMessage;
}

function MessageText({ content }: { content: string }) {
  return (
    <p className="whitespace-pre-wrap text-sm leading-relaxed [overflow-wrap:anywhere]">
      {content.split(/(\[S\d+\])/g).map((part, index) =>
        /^\[S\d+\]$/.test(part) ? (
          <Link
            className="font-bold text-[var(--accent-strong)] underline decoration-dotted underline-offset-2"
            key={`${part}-${index}`}
            to={`/filings?search=${encodeURIComponent(part.slice(1, -1))}`}
          >
            {part}
          </Link>
        ) : (
          part
        ),
      )}
    </p>
  );
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isAssistant = message.role === "assistant";
  return (
    <article
      aria-label={isAssistant ? "Analyst response" : "Your question"}
      className={`flex min-w-0 ${isAssistant ? "justify-start" : "justify-end"}`}
    >
      <div
        className={`min-w-0 max-w-[min(100%,52rem)] rounded-2xl px-4 py-3 sm:px-5 ${
          isAssistant
            ? "border border-[var(--line)] bg-[var(--surface)] text-[var(--text)]"
            : "bg-[var(--accent)] text-white"
        }`}
      >
        {isAssistant ? (
          <AIResponseMarkdown
            content={message.content}
            references={message.evidence_references ?? []}
          />
        ) : (
          <MessageText content={message.content} />
        )}
        {isAssistant && message.evidence_references?.length ? (
          <EvidencePanel references={message.evidence_references} />
        ) : null}
        {isAssistant && message.warnings?.length ? (
          <ul
            className="mt-3 space-y-1 border-t border-[var(--line)] pt-3 text-xs text-[var(--warning)]"
            aria-label="Answer limitations"
          >
            {message.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}


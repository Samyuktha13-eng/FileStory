import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react";
import { AlertCircle, LoaderCircle, Send, Trash2 } from "lucide-react";
import { useAIChat } from "../../hooks/useAIChat";
import ChatMessage from "./ChatMessage";

const suggestedQuestions = [
  "Explain the company's financial journey.",
  "What were the strongest financial years?",
  "Which years reported losses?",
  "Identify unusual financial changes.",
  "Explain the FY2023-24 revenue decline.",
  "What are the company's financial risks?",
  "Explain the What-If simulation results.",
  "Which assumptions have the greatest impact?",
  "Suggest possible areas for business improvement.",
];

export default function AIChat() {
  const {
    messages,
    isLoading,
    error,
    sendMessage,
    retryLastMessage,
    clearConversation,
  } = useAIChat();
  const [question, setQuestion] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const retrySecondsRemaining =
    error?.retryAt === null || error?.retryAt === undefined
      ? 0
      : Math.max(0, Math.ceil((error.retryAt - now) / 1000));
  const isRateLimited = error?.status === 429 && retrySecondsRemaining > 0;
  const canRetryLastMessage =
    error !== null && messages[messages.length - 1]?.role === "user";

  useEffect(() => {
    if (error?.retryAt === null || error?.retryAt === undefined) return;
    const updateTime = () => setNow(Date.now());
    updateTime();
    const timer = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(timer);
  }, [error?.retryAt]);

  async function submit(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || isLoading || isRateLimited) return;
    setQuestion("");
    await sendMessage(trimmed);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
  }

  return (
    <section
      aria-label="Company financial analyst chat"
      className="panel overflow-hidden"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-4 sm:px-6">
        <div>
          <h2 className="text-sm font-bold text-[var(--text)]">
            Ask the financial analyst
          </h2>
          <p className="mt-1 text-[10px] text-[var(--muted)]">
            Responses are limited to retrieved company records and cite filing IDs.
          </p>
        </div>
        <button
          aria-label="Clear conversation"
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[var(--line)] px-2.5 text-[10px] font-semibold text-[var(--muted)] transition hover:bg-[var(--surface-raised)] disabled:opacity-50 sm:px-3"
          disabled={isLoading}
          onClick={clearConversation}
          type="button"
        >
          <Trash2 size={13} />
          <span className="hidden sm:inline">Clear conversation</span>
          <span className="sm:hidden">Clear</span>
        </button>
      </div>

      <div className="space-y-4 p-4 sm:p-6">
        {messages.length === 0 ? (
          <div className="rounded-xl bg-[var(--surface-raised)] p-4">
            <p className="text-xs font-semibold text-[var(--text)]">
              Start with a suggested question
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {suggestedQuestions.map((suggestion) => (
                <button
                  className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-left text-[10px] font-medium text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent-strong)] disabled:opacity-50"
                  disabled={isLoading || isRateLimited}
                  key={suggestion}
                  onClick={() => {
                    setQuestion("");
                    void sendMessage(suggestion);
                  }}
                  type="button"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div
            aria-live="polite"
            aria-relevant="additions"
            className="max-h-[58vh] min-w-0 space-y-4 overflow-x-hidden overflow-y-auto pr-1"
            role="log"
          >
            {messages.map((message, index) => (
              <ChatMessage
                key={`${message.role}-${index}`}
                message={message}
              />
            ))}
            {isLoading ? (
              <div
                className="flex items-center gap-2 text-xs font-medium text-[var(--muted)]"
                role="status"
              >
                <LoaderCircle className="animate-spin" size={15} />
                Retrieving evidence and preparing an answer…
              </div>
            ) : null}
          </div>
        )}

        {error ? (
          <div
            className="flex items-start gap-2 rounded-xl border border-[var(--negative)]/25 bg-[var(--negative-soft)] p-3 text-xs text-[var(--text)]"
            role="alert"
          >
            <AlertCircle
              className="mt-0.5 shrink-0 text-[var(--negative)]"
              size={15}
            />
            <div className="min-w-0 flex-1">
              <p>{error.message}</p>
              {error.status === 429 ? (
                <p className="mt-1 text-[var(--muted)]">
                  {isRateLimited
                    ? `Retry available in ${retrySecondsRemaining} seconds.`
                    : "You can try again now."}
                </p>
              ) : null}
            </div>
            {canRetryLastMessage ? (
              <button
                aria-label="Retry last question"
                className="shrink-0 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-[10px] font-semibold hover:bg-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isLoading || isRateLimited}
                onClick={() => void retryLastMessage()}
                type="button"
              >
                {isRateLimited
                  ? `Retry in ${retrySecondsRemaining}s`
                  : "Retry question"}
              </button>
            ) : null}
          </div>
        ) : null}

        <form className="flex items-end gap-2" onSubmit={submit}>
          <label className="min-w-0 flex-1">
            <span className="sr-only">Ask a question about the company</span>
            <textarea
              className="input-control block min-h-[46px] w-full resize-y px-3 py-3 text-sm"
              maxLength={2000}
              onChange={(event) => setQuestion(event.currentTarget.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about reported financials, filings, or a completed simulation…"
              rows={2}
              value={question}
            />
          </label>
          <button
            aria-label={isLoading ? "Answer is loading" : "Send question"}
            className="inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!question.trim() || isLoading || isRateLimited}
            type="submit"
          >
            {isLoading ? (
              <LoaderCircle className="animate-spin" size={17} />
            ) : (
              <Send size={17} />
            )}
          </button>
        </form>
        <p className="text-[9px] leading-relaxed text-[var(--muted)]">
          Press Enter to send · Shift+Enter for a new line. Avoid entering
          confidential personal or financial information.
        </p>
      </div>
    </section>
  );
}


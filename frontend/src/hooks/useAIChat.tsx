import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import type { AIMessage } from "../types/ai";
import { ApiRequestError } from "../services/api";
import { aiService } from "../services/aiService";
import { useSimulationSession } from "./useSimulationSession";

export interface AIChatError {
  message: string;
  status: number | null;
  retryAt: number | null;
}

interface AIChatContextValue {
  messages: AIMessage[];
  isLoading: boolean;
  error: AIChatError | null;
  sendMessage: (question: string) => Promise<void>;
  retryLastMessage: () => Promise<void>;
  clearConversation: () => void;
}

const AIChatContext = createContext<AIChatContextValue | null>(null);

function getRetryAt(retryAfter: string | null): number {
  const value = retryAfter?.trim();
  if (value) {
    const seconds = Number(value);
    if (Number.isFinite(seconds) && seconds >= 0) {
      return Date.now() + seconds * 1000;
    }
    const retryDate = Date.parse(value);
    if (!Number.isNaN(retryDate)) return retryDate;
  }
  return Date.now() + 30_000;
}

function toAIChatError(reason: unknown): AIChatError {
  if (reason instanceof ApiRequestError) {
    if (reason.status === 429) {
      return {
        message: "The AI service is temporarily rate-limited. Please wait before trying again.",
        status: reason.status,
        retryAt: getRetryAt(reason.retryAfter),
      };
    }
    if (reason.status === 502) {
      return {
        message: "The response could not be validated, so it was not displayed. Your question is saved; you can retry it.",
        status: reason.status,
        retryAt: null,
      };
    }
    return { message: reason.message, status: reason.status, retryAt: null };
  }
  return {
    message:
      reason instanceof Error
        ? reason.message
        : "The AI Analyst could not complete your request. Please try again.",
    status: null,
    retryAt: null,
  };
}

export function AIChatProvider({ children }: PropsWithChildren) {
  const { simulationRequest } = useSimulationSession();
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<AIChatError | null>(null);
  const activeRequest = useRef<AbortController | null>(null);

  const submitMessage = useCallback(
    async (question: string, retry = false) => {
      const trimmedQuestion = question.trim();
      if (!trimmedQuestion || activeRequest.current) return;
      if (
        error?.status === 429 &&
        error.retryAt !== null &&
        Date.now() < error.retryAt
      ) {
        return;
      }

      const controller = new AbortController();
      activeRequest.current = controller;
      const history = retry ? messages.slice(0, -1) : messages;
      const conversation = history
        .slice(-8)
        .map(({ role, content }) => ({ role, content }));
      if (!retry) {
        setMessages((current) => [
          ...current,
          { role: "user", content: trimmedQuestion },
        ]);
      }
      setIsLoading(true);
      setError(null);

      try {
        const response = await aiService.sendMessage(
          {
            question: trimmedQuestion,
            conversation,
            ...(simulationRequest
              ? { simulation_request: simulationRequest }
              : {}),
          },
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setMessages((current) => [
            ...current,
            {
              role: "assistant",
              content: response.answer,
              evidence_references: response.evidence_references,
              warnings: response.warnings,
            },
          ]);
        }
      } catch (reason: unknown) {
        if (!controller.signal.aborted) setError(toAIChatError(reason));
      } finally {
        if (activeRequest.current === controller) {
          activeRequest.current = null;
          setIsLoading(false);
        }
      }
    },
    [error, messages, simulationRequest],
  );

  const sendMessage = useCallback(
    (question: string) => submitMessage(question),
    [submitMessage],
  );

  const retryLastMessage = useCallback(() => {
    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || lastMessage.role !== "user") return Promise.resolve();
    return submitMessage(lastMessage.content, true);
  }, [messages, submitMessage]);

  const clearConversation = useCallback(() => {
    activeRequest.current?.abort();
    activeRequest.current = null;
    setMessages([]);
    setError((current) =>
      current?.status === 429 &&
      current.retryAt !== null &&
      Date.now() < current.retryAt
        ? current
        : null,
    );
    setIsLoading(false);
  }, []);

  useEffect(() => () => {
    activeRequest.current?.abort();
  }, []);

  const value = useMemo(
    () => ({
      messages,
      isLoading,
      error,
      sendMessage,
      retryLastMessage,
      clearConversation,
    }),
    [messages, isLoading, error, sendMessage, retryLastMessage, clearConversation],
  );

  return <AIChatContext.Provider value={value}>{children}</AIChatContext.Provider>;
}

export function useAIChat(): AIChatContextValue {
  const context = useContext(AIChatContext);
  if (!context) throw new Error("useAIChat must be used inside AIChatProvider.");
  return context;
}

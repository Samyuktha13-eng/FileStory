import { apiRequest } from "./api";
import type { AIChatRequest, AIChatResponse } from "../types/ai";

export const aiService = {
  sendMessage: (request: AIChatRequest, signal?: AbortSignal) =>
    apiRequest<AIChatResponse>("/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal,
    }),
};


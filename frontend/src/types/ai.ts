export interface EvidenceReference {
  filing_id: string;
  label: string;
}

export interface AIMessage {
  role: "user" | "assistant";
  content: string;
  evidence_references?: EvidenceReference[];
  warnings?: string[];
}

export type AIQuestionCategory =
  | "company"
  | "financials"
  | "data_quality"
  | "timeline"
  | "risks"
  | "simulation"
  | "unsupported";

export interface AIChatRequest {
  question: string;
  conversation: Array<Pick<AIMessage, "role" | "content">>;
  simulation_request?: SimulationRequest | ScenarioCompareRequest;
}

export interface AIChatResponse {
  company: string;
  category: AIQuestionCategory;
  answer: string;
  evidence_references: EvidenceReference[];
  warnings: string[];
}

import type {
  ScenarioCompareRequest,
  SimulationRequest,
} from "./simulation";


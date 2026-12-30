import { apiRequest } from "./api";
import type {
  IndustryListResponse,
  IndustryKey,
  ScenarioCompareRequest,
  ScenarioCompareResponse,
  SimulationParameterConfig,
  SimulationRequest,
  SimulationResponse,
} from "../types/simulation";

export const simulationService = {
  getIndustries: (signal?: AbortSignal) =>
    apiRequest<IndustryListResponse>("/simulation/industries", { signal }),
  getParameters: (industry: IndustryKey, signal?: AbortSignal) =>
    apiRequest<SimulationParameterConfig>(
      `/simulation/parameters/${industry}`,
      { signal },
    ),
  run: (request: SimulationRequest, signal?: AbortSignal) =>
    apiRequest<SimulationResponse>("/simulation/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal,
    }),
  compare: (request: ScenarioCompareRequest, signal?: AbortSignal) =>
    apiRequest<ScenarioCompareResponse>("/simulation/compare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal,
    }),
};

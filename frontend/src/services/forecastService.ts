import { apiRequest } from "./api";
import type { ForecastPerformanceResponse } from "../types/forecast";

export const forecastService = {
  getPerformance: (runId?: string, signal?: AbortSignal) => {
    const query = runId ? `?run_id=${encodeURIComponent(runId)}` : "";
    return apiRequest<ForecastPerformanceResponse>(
      `/forecast-performance${query}`,
      { signal },
    );
  },
  generate: () =>
    apiRequest<ForecastPerformanceResponse>(
      "/forecast-performance/generate",
      { method: "POST" },
    ),
};

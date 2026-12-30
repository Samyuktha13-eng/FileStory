import { apiRequest } from "./api";
import type { AnomaliesResponse } from "../types/anomaly";
import type { CompanyResponse } from "../types/company";
import type { FilingsResponse } from "../types/filing";
import type { FinancialAnalysisResponse } from "../types/financial";
import type { TimelineResponse } from "../types/timeline";

export const companyService = {
  getCompany: (signal?: AbortSignal) =>
    apiRequest<CompanyResponse>("/company", { signal }),
  getFilings: (signal?: AbortSignal) =>
    apiRequest<FilingsResponse>("/filings", { signal }),
  getFinancials: (signal?: AbortSignal) =>
    apiRequest<FinancialAnalysisResponse>("/financials", { signal }),
  getAnomalies: (signal?: AbortSignal) =>
    apiRequest<AnomaliesResponse>("/anomalies", { signal }),
  getTimeline: (signal?: AbortSignal) =>
    apiRequest<TimelineResponse>("/timeline", { signal }),
};

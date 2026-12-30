import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import type { Anomaly } from "../types/anomaly";
import type { CompanyResponse } from "../types/company";
import type { Filing } from "../types/filing";
import type { FinancialAnalysisResponse } from "../types/financial";
import type { TimelineEvent } from "../types/timeline";
import { companyService } from "../services/companyService";

interface CompanyDataContextValue {
  company: CompanyResponse | null;
  filings: Filing[];
  financials: FinancialAnalysisResponse | null;
  anomalies: Anomaly[];
  timeline: TimelineEvent[];
  isLoading: boolean;
  error: string | null;
  reload: () => void;
}

const CompanyDataContext = createContext<CompanyDataContextValue | null>(null);

export function CompanyDataProvider({ children }: PropsWithChildren) {
  const [company, setCompany] = useState<CompanyResponse | null>(null);
  const [filings, setFilings] = useState<Filing[]>([]);
  const [financials, setFinancials] = useState<FinancialAnalysisResponse | null>(null);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestKey, setRequestKey] = useState(0);

  const reload = useCallback(() => setRequestKey((key) => key + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    Promise.all([
      companyService.getCompany(controller.signal),
      companyService.getFilings(controller.signal),
      companyService.getFinancials(controller.signal),
      companyService.getAnomalies(controller.signal),
      companyService.getTimeline(controller.signal),
    ])
      .then(([companyResponse, filingsResponse, financialResponse, anomalyResponse, timelineResponse]) => {
        setCompany(companyResponse);
        setFilings(filingsResponse.filings);
        setFinancials(financialResponse);
        setAnomalies(anomalyResponse.anomalies);
        setTimeline(timelineResponse.events);
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        setError(reason instanceof Error ? reason.message : "Unable to load company data.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [requestKey]);

  const value = useMemo(
    () => ({
      company,
      filings,
      financials,
      anomalies,
      timeline,
      isLoading,
      error,
      reload,
    }),
    [company, filings, financials, anomalies, timeline, isLoading, error, reload],
  );

  return <CompanyDataContext.Provider value={value}>{children}</CompanyDataContext.Provider>;
}

export function useCompanyData(): CompanyDataContextValue {
  const context = useContext(CompanyDataContext);
  if (!context) {
    throw new Error("useCompanyData must be used inside CompanyDataProvider.");
  }
  return context;
}

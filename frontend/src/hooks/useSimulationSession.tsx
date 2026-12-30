import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import type {
  ScenarioCompareRequest,
  SimulationRequest,
} from "../types/simulation";

type SimulationRequestContext = SimulationRequest | ScenarioCompareRequest;

interface SimulationSessionValue {
  simulationRequest: SimulationRequestContext | null;
  setSimulationRequest: (request: SimulationRequestContext) => void;
  clearSimulationRequest: () => void;
}

const SimulationSessionContext = createContext<SimulationSessionValue | null>(null);

export function SimulationSessionProvider({ children }: PropsWithChildren) {
  const [simulationRequest, setSimulationRequestState] =
    useState<SimulationRequestContext | null>(null);
  const setSimulationRequest = useCallback(
    (request: SimulationRequestContext) => setSimulationRequestState(request),
    [],
  );
  const clearSimulationRequest = useCallback(
    () => setSimulationRequestState(null),
    [],
  );
  const value = useMemo(
    () => ({
      simulationRequest,
      setSimulationRequest,
      clearSimulationRequest,
    }),
    [simulationRequest, setSimulationRequest, clearSimulationRequest],
  );
  return (
    <SimulationSessionContext.Provider value={value}>
      {children}
    </SimulationSessionContext.Provider>
  );
}

export function useSimulationSession(): SimulationSessionValue {
  const context = useContext(SimulationSessionContext);
  if (!context) {
    throw new Error(
      "useSimulationSession must be used inside SimulationSessionProvider.",
    );
  }
  return context;
}

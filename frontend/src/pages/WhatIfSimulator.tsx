import { useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowRight, Building2, FlaskConical, LoaderCircle } from "lucide-react";
import ParameterEditor from "../components/simulation/ParameterEditor";
import ScenarioComparison from "../components/simulation/ScenarioComparison";
import SimulationResults from "../components/simulation/SimulationResults";
import { useCompanyData } from "../hooks/useCompanyData";
import { useSimulationSession } from "../hooks/useSimulationSession";
import { simulationService } from "../services/simulationService";
import type {
  IndustryKey,
  ScenarioAdjustment,
  ScenarioCompareResponse,
  ScenarioName,
  SimulationParameterConfig,
  SimulationResponse,
} from "../types/simulation";

const defaultScenarios: ScenarioAdjustment[] = [
  {
    name: "conservative",
    revenue_growth_adjustment_pct: -5,
    expense_change_pct: 10,
  },
  {
    name: "moderate",
    revenue_growth_adjustment_pct: 0,
    expense_change_pct: 0,
  },
  {
    name: "optimistic",
    revenue_growth_adjustment_pct: 5,
    expense_change_pct: -5,
  },
];

type ProjectionYears = 1 | 3 | 5;

function messageFrom(error: unknown): string {
  return error instanceof Error ? error.message : "An unexpected simulator error occurred.";
}

function isValidScenario(scenarios: ScenarioAdjustment[]): boolean {
  return scenarios.every(
    (scenario) =>
      Number.isFinite(scenario.revenue_growth_adjustment_pct) &&
      scenario.revenue_growth_adjustment_pct >= -90 &&
      scenario.revenue_growth_adjustment_pct <= 200 &&
      Number.isFinite(scenario.expense_change_pct) &&
      scenario.expense_change_pct >= -90 &&
      scenario.expense_change_pct <= 300,
  );
}

export default function WhatIfSimulator() {
  const { company, financials } = useCompanyData();
  const { setSimulationRequest, clearSimulationRequest } =
    useSimulationSession();
  const [industries, setIndustries] = useState<
    Array<{ key: IndustryKey; label: string; description: string }>
  >([]);
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryKey | "">("");
  const [parameterConfig, setParameterConfig] =
    useState<SimulationParameterConfig | null>(null);
  const [parameterValues, setParameterValues] = useState<Record<string, number>>({});
  const [projectionYears, setProjectionYears] = useState<ProjectionYears>(5);
  const [scenarios, setScenarios] = useState<ScenarioAdjustment[]>(defaultScenarios);
  const [simulation, setSimulation] = useState<SimulationResponse | null>(null);
  const [comparison, setComparison] = useState<ScenarioCompareResponse | null>(null);
  const [isLoadingIndustries, setIsLoadingIndustries] = useState(true);
  const [isLoadingParameters, setIsLoadingParameters] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isComparing, setIsComparing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [industryReloadKey, setIndustryReloadKey] = useState(0);
  const [parameterReloadKey, setParameterReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoadingIndustries(true);
    simulationService
      .getIndustries(controller.signal)
      .then((response) => {
        setIndustries(response.industries);
        setError(null);
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(messageFrom(reason));
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingIndustries(false);
      });
    return () => controller.abort();
  }, [industryReloadKey]);

  useEffect(() => {
    if (!selectedIndustry) {
      setParameterConfig(null);
      setParameterValues({});
      return;
    }
    const controller = new AbortController();
    setIsLoadingParameters(true);
    setParameterConfig(null);
    setParameterValues({});
    setError(null);
    simulationService
      .getParameters(selectedIndustry, controller.signal)
      .then((config) => {
        setParameterConfig(config);
        setParameterValues(
          Object.fromEntries(
            config.parameters.flatMap((parameter) =>
              parameter.default_value === null
                ? []
                : [[parameter.key, parameter.default_value]],
            ),
          ),
        );
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(messageFrom(reason));
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingParameters(false);
      });
    return () => controller.abort();
  }, [selectedIndustry, parameterReloadKey]);

  const invalidParameter = useMemo(
    () =>
      parameterConfig?.parameters.find((parameter) => {
        const value = parameterValues[parameter.key];
        if (value === undefined) return parameter.required;
        return (
          !Number.isFinite(value) ||
          value < parameter.minimum ||
          value > parameter.maximum ||
          (parameter.input_type === "integer" && !Number.isInteger(value))
        );
      }),
    [parameterConfig, parameterValues],
  );
  const canSubmit =
    Boolean(parameterConfig) &&
    !invalidParameter &&
    !isLoadingParameters &&
    Object.keys(parameterValues).length > 0;

  function clearResults() {
    setSimulation(null);
    setComparison(null);
    setError(null);
    clearSimulationRequest();
  }

  function handleIndustryChange(value: string) {
    setSelectedIndustry(value as IndustryKey | "");
    clearResults();
  }

  function handleParameterChange(key: string, value: number | undefined) {
    setParameterValues((current) => {
      const next = { ...current };
      if (value === undefined) delete next[key];
      else next[key] = value;
      return next;
    });
    clearResults();
  }

  function resetParameters() {
    if (!parameterConfig) return;
    setParameterValues(
      Object.fromEntries(
        parameterConfig.parameters.flatMap((parameter) =>
          parameter.default_value === null
            ? []
            : [[parameter.key, parameter.default_value]],
        ),
      ),
    );
    clearResults();
  }

  function handleScenarioChange(
    name: ScenarioName,
    field: keyof ScenarioAdjustment,
    value: number,
  ) {
    setScenarios((current) =>
      current.map((scenario) =>
        scenario.name === name ? { ...scenario, [field]: value } : scenario,
      ),
    );
    setComparison(null);
    setError(null);
    if (comparison) clearSimulationRequest();
  }

  async function runSimulation() {
    if (!selectedIndustry || !canSubmit) return;
    setIsRunning(true);
    setError(null);
    setSimulation(null);
    setComparison(null);
    clearSimulationRequest();
    const request = {
      industry: selectedIndustry,
      projection_years: projectionYears,
      parameters: parameterValues,
    };
    try {
      const result = await simulationService.run(request);
      setSimulation(result);
      setSimulationRequest(request);
    } catch (reason: unknown) {
      setError(messageFrom(reason));
    } finally {
      setIsRunning(false);
    }
  }

  async function compareScenarios() {
    if (!selectedIndustry || !canSubmit || !isValidScenario(scenarios)) return;
    setIsComparing(true);
    setError(null);
    setSimulation(null);
    setComparison(null);
    clearSimulationRequest();
    const request = {
      industry: selectedIndustry,
      projection_years: projectionYears,
      parameters: parameterValues,
      scenarios,
    };
    try {
      const result = await simulationService.compare(request);
      setComparison(result);
      setSimulationRequest(request);
    } catch (reason: unknown) {
      setError(messageFrom(reason));
    } finally {
      setIsComparing(false);
    }
  }

  return (
    <div className="space-y-6 sm:space-y-7">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[var(--purple)]">
            <FlaskConical size={14} />
            Planning workspace
          </p>
          <h1 className="mt-1 text-[clamp(1.55rem,3vw,2rem)] font-bold tracking-[-0.055em] text-[var(--text)]">
            What-If Simulator
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            Explore how editable business assumptions could affect future
            financials. Results are hypothetical scenarios, not predictions.
          </p>
        </div>
        <span className="w-fit rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-[10px] font-semibold text-[var(--muted)]">
          Deterministic model · no AI calculations
        </span>
      </header>

      {error && (
        <div
          className="flex flex-col gap-3 rounded-xl border border-[var(--negative)]/25 bg-[var(--negative-soft)] p-4 sm:flex-row sm:items-center sm:justify-between"
          role="alert"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 shrink-0 text-[var(--negative)]" size={17} />
            <p className="text-xs leading-relaxed text-[var(--text)]">{error}</p>
          </div>
          <button
            className="w-fit rounded-lg border border-[var(--negative)]/30 px-3 py-2 text-xs font-semibold text-[var(--negative)] hover:bg-[var(--surface)]"
            onClick={() => {
              setError(null);
              if (industries.length === 0) setIndustryReloadKey((key) => key + 1);
              else if (selectedIndustry) setParameterReloadKey((key) => key + 1);
            }}
            type="button"
          >
            Retry
          </button>
        </div>
      )}

      <section className="panel grid gap-4 p-4 sm:grid-cols-[1.2fr_1fr_0.8fr] sm:items-end sm:p-5">
        <div className="sm:col-span-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
            Company and model selection
          </p>
        </div>
        <div className="rounded-xl bg-[var(--surface-raised)] p-3">
          <p className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">
            Company from filings API
          </p>
          <div className="mt-2 flex items-center gap-2">
            <Building2 className="shrink-0 text-[var(--accent)]" size={17} />
            <span className="text-sm font-bold text-[var(--text)]">
              {company?.company ?? "Company data unavailable"}
            </span>
          </div>
          {company?.is_fictional && (
            <p className="mt-2 text-[10px] font-semibold text-[var(--warning)]">
              Fictional demonstration data · not a real company
            </p>
          )}
        </div>

        <label className="block">
          <span className="text-xs font-semibold text-[var(--text)]">
            Industry
          </span>
          <select
            className="input-control mt-2 w-full px-3 text-sm"
            disabled={isLoadingIndustries || isRunning || isComparing}
            onChange={(event) => handleIndustryChange(event.currentTarget.value)}
            value={selectedIndustry}
          >
            <option value="">
              {isLoadingIndustries ? "Loading industries…" : "Select an industry"}
            </option>
            {industries.map((industry) => (
              <option key={industry.key} value={industry.key}>
                {industry.label}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-[10px] leading-relaxed text-[var(--muted)]">
            Industry is not identified in the filings; choose a model profile.
          </span>
        </label>

        <fieldset>
          <legend className="text-xs font-semibold text-[var(--text)]">
            Projection period
          </legend>
          <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-[var(--surface-raised)] p-1">
            {([1, 3, 5] as const).map((years) => (
              <button
                aria-pressed={projectionYears === years}
                className={`rounded-lg px-2 py-2 text-xs font-bold transition ${
                  projectionYears === years
                    ? "bg-[var(--surface)] text-[var(--accent-strong)] shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
                disabled={isRunning || isComparing}
                key={years}
                onClick={() => {
                  setProjectionYears(years);
                  clearResults();
                }}
                type="button"
              >
                {years} year{years === 1 ? "" : "s"}
              </button>
            ))}
          </div>
        </fieldset>

        {selectedIndustry && industries.find((item) => item.key === selectedIndustry) && (
          <p className="text-[11px] leading-relaxed text-[var(--muted)] sm:col-span-3">
            {industries.find((item) => item.key === selectedIndustry)?.description}
          </p>
        )}
      </section>

      {!selectedIndustry && !isLoadingIndustries && industries.length > 0 && (
        <section className="flex items-start gap-3 rounded-xl border border-[var(--accent)]/20 bg-[var(--accent-soft)] p-4">
          <ArrowRight className="mt-0.5 shrink-0 text-[var(--accent)]" size={17} />
          <p className="text-xs leading-relaxed text-[var(--text)]">
            Choose an industry to load only its relevant assumptions. Your
            company name is read from the existing company API; no company data
            or financial values are hardcoded in this page.
          </p>
        </section>
      )}

      {isLoadingParameters && (
        <div className="flex items-center gap-2 py-4 text-xs font-medium text-[var(--muted)]">
          <LoaderCircle className="animate-spin" size={16} />
          Loading industry assumptions…
        </div>
      )}

      {parameterConfig && (
        <>
          <ParameterEditor
            disabled={isRunning || isComparing}
            onChange={handleParameterChange}
            onReset={resetParameters}
            parameters={parameterConfig.parameters}
            values={parameterValues}
          />
          {invalidParameter && (
            <p className="text-xs text-[var(--warning)]" role="status">
              {invalidParameter.required && parameterValues[invalidParameter.key] === undefined
                ? `${invalidParameter.label} is required to calculate estimated profit.`
                : `Check the value for ${invalidParameter.label}.`}
            </p>
          )}

          <section className="flex flex-col gap-3 rounded-xl border border-[var(--warning)]/25 bg-[var(--warning-soft)]/60 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold text-[var(--text)]">
                Historical actuals are kept separate
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted)]">
                {financials?.missing_financial_years.length
                  ? `Missing FY ${financials.missing_financial_years.join(", ")} remains missing—not zero. `
                  : ""}
                The expense assumption is a residual proxy, not a reported
                operating-expense figure. Projected results are hypothetical.
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={!canSubmit || isRunning || isComparing}
                onClick={runSimulation}
                type="button"
              >
                {isRunning ? (
                  <>
                    <LoaderCircle className="animate-spin" size={14} />
                    Simulating…
                  </>
                ) : (
                  "Run simulation"
                )}
              </button>
            </div>
          </section>

          {simulation && <SimulationResults result={simulation} />}

          <ScenarioComparison
            assumptions={scenarios}
            disabled={!canSubmit || isRunning}
            isRunning={isComparing}
            onChange={handleScenarioChange}
            onCompare={compareScenarios}
            result={comparison}
            scenarioValid={isValidScenario(scenarios)}
          />
        </>
      )}
    </div>
  );
}

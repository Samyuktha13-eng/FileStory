export type IndustryKey = "manufacturing" | "it_services" | "retail";
export type ScenarioName = "conservative" | "moderate" | "optimistic";
export type ParameterInputType = "percent" | "currency" | "integer";
export type ParameterDefaultSource =
  | "illustrative_default"
  | "derived_from_filings"
  | "user_required";
export type AssumptionSource =
  | "filing_derived"
  | "illustrative_default"
  | "user_entered";

export interface IndustryOption {
  key: IndustryKey;
  label: string;
  description: string;
}

export interface IndustryListResponse {
  industries: IndustryOption[];
}

export interface SimulationParameterDefinition {
  key: string;
  label: string;
  description: string;
  default_value: number | null;
  minimum: number;
  maximum: number;
  input_type: ParameterInputType;
  unit: string;
  required: boolean;
  default_source: ParameterDefaultSource;
  step: number;
}

export interface SimulationParameterConfig {
  industry: IndustryKey;
  industry_label: string;
  parameters: SimulationParameterDefinition[];
}

export interface ScenarioAdjustment {
  name: ScenarioName;
  revenue_growth_adjustment_pct: number;
  expense_change_pct: number;
}

export interface SimulationRequest {
  industry: IndustryKey;
  projection_years: 1 | 3 | 5;
  parameters: Record<string, number>;
}

export interface ScenarioCompareRequest extends SimulationRequest {
  scenarios: ScenarioAdjustment[];
}

export interface HistoricalSimulationYear {
  financial_year: string;
  data_type: "actual" | "missing";
  revenue_inr_lakh: number | null;
  profit_inr_lakh: number | null;
  revenue_growth_pct: number | null;
  profit_margin_pct: number | null;
  filing_ids: string[];
}

export interface ProjectedSimulationYear {
  financial_year: string;
  data_type: "projected";
  revenue_inr_lakh: number;
  revenue_growth_pct: number;
  estimated_expenses_inr_lakh: number;
  estimated_profit_inr_lakh: number;
  profit_margin_pct: number;
}

export interface SimulationAssumption {
  key: string;
  label: string;
  value: number;
  unit: string;
  source: AssumptionSource;
  explanation: string;
}

export interface SimulationResponse {
  company: string;
  is_fictional: boolean;
  industry: IndustryKey;
  industry_label: string;
  currency: "INR";
  unit: "lakh";
  projection_years: 1 | 3 | 5;
  latest_actual: HistoricalSimulationYear;
  historical: HistoricalSimulationYear[];
  projections: ProjectedSimulationYear[];
  assumptions: SimulationAssumption[];
  warnings: string[];
  methodology: string[];
}

export interface ScenarioResult {
  name: ScenarioName;
  label: string;
  revenue_growth_adjustment_pct: number;
  expense_change_pct: number;
  result: SimulationResponse;
}

export interface ScenarioCompareResponse {
  company: string;
  industry: IndustryKey;
  industry_label: string;
  projection_years: 1 | 3 | 5;
  scenarios: ScenarioResult[];
}

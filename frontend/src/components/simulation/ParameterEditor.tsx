import { RotateCcw, SlidersHorizontal } from "lucide-react";
import type {
  SimulationParameterDefinition,
} from "../../types/simulation";
import { formatInr } from "../../utils/formatCurrency";

interface ParameterEditorProps {
  parameters: SimulationParameterDefinition[];
  values: Record<string, number>;
  onChange: (key: string, value: number | undefined) => void;
  onReset: () => void;
  disabled?: boolean;
}

function sourceLabel(
  parameter: SimulationParameterDefinition,
  value: number | undefined,
): string {
  if (value === undefined) return "Required input";
  if (
    parameter.default_value !== null &&
    Math.abs(value - parameter.default_value) < 0.000001
  ) {
    return parameter.default_source === "derived_from_filings"
      ? "Derived from filings"
      : "Illustrative default";
  }
  return "Your assumption";
}

function displayValue(
  parameter: SimulationParameterDefinition,
  value: number,
): string {
  if (parameter.input_type === "currency") return formatInr(value);
  if (parameter.input_type === "integer") {
    return `${new Intl.NumberFormat("en-IN").format(value)} ${parameter.unit}`;
  }
  return `${value}%`;
}

export default function ParameterEditor({
  parameters,
  values,
  onChange,
  onReset,
  disabled = false,
}: ParameterEditorProps) {
  return (
    <section className="panel p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <SlidersHorizontal size={17} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[var(--text)]">Business assumptions</h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--muted)]">
              Defaults are illustrative unless marked as derived from filings.
              Change any value to explore a different hypothetical case.
            </p>
          </div>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-xs font-semibold text-[var(--muted)] transition hover:bg-[var(--surface-raised)] hover:text-[var(--text)]"
          disabled={disabled}
          onClick={onReset}
          type="button"
        >
          <RotateCcw size={14} />
          Reset assumptions
        </button>
      </div>

      <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
        {parameters.map((parameter) => {
          const value = values[parameter.key];
          const isValid =
            value === undefined
              ? !parameter.required
              : Number.isFinite(value) &&
                value >= parameter.minimum &&
                value <= parameter.maximum &&
                (parameter.input_type !== "integer" || Number.isInteger(value));
          const numberValue = value !== undefined && Number.isFinite(value);
          return (
            <div className="min-w-0" key={parameter.key}>
              <div className="flex items-start justify-between gap-3">
                <label
                  className="text-xs font-semibold text-[var(--text)]"
                  htmlFor={`parameter-${parameter.key}`}
                >
                  {parameter.label}
                </label>
                <span
                  className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-semibold ${
                    value === undefined
                      ? "bg-[var(--warning-soft)] text-[var(--warning)]"
                      : "bg-[var(--surface-raised)] text-[var(--muted)]"
                  }`}
                >
                  {sourceLabel(parameter, value)}
                </span>
              </div>
              <p className="mt-1 min-h-9 text-[11px] leading-relaxed text-[var(--muted)]">
                {parameter.description}
              </p>

              <div className="mt-2 flex items-center gap-3">
                {numberValue ? (
                  <input
                    aria-label={`${parameter.label} slider`}
                    className="h-2 min-w-0 flex-1 cursor-pointer accent-[var(--accent)]"
                    disabled={disabled}
                    max={parameter.maximum}
                    min={parameter.minimum}
                    onChange={(event) =>
                      onChange(parameter.key, Number(event.currentTarget.value))
                    }
                    step={parameter.step}
                    type="range"
                    value={value}
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="h-2 min-w-0 flex-1 rounded-full bg-[var(--surface-raised)]"
                  />
                )}
                <input
                  aria-invalid={!isValid}
                  className={`input-control w-32 px-3 text-right text-xs font-semibold ${
                    !isValid ? "border-[var(--negative)]" : ""
                  }`}
                  disabled={disabled}
                  id={`parameter-${parameter.key}`}
                  max={parameter.maximum}
                  min={parameter.minimum}
                  onChange={(event) => {
                    const raw = event.currentTarget.value;
                    onChange(
                      parameter.key,
                      raw === "" ? undefined : Number(raw),
                    );
                  }}
                  required={parameter.required}
                  step={parameter.step}
                  type="number"
                  value={value ?? ""}
                />
              </div>
              <div className="mt-1 flex justify-between text-[9px] text-[var(--muted)]">
                <span>
                  {parameter.input_type === "currency"
                    ? formatInr(parameter.minimum)
                    : `${parameter.minimum} ${parameter.unit}`}
                </span>
                <span>
                  {numberValue && value !== undefined
                    ? displayValue(parameter, value)
                    : "Enter a value"}
                </span>
                <span>
                  {parameter.input_type === "currency"
                    ? formatInr(parameter.maximum)
                    : `${parameter.maximum} ${parameter.unit}`}
                </span>
              </div>
              {!isValid && (
                <p className="mt-1 text-[10px] font-medium text-[var(--negative)]" role="alert">
                  Enter a value from {parameter.minimum} to {parameter.maximum}
                  {parameter.input_type === "integer" ? " (whole number)." : ` ${parameter.unit}.`}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

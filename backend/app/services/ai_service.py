import math
import re
from typing import Any, Literal, TypedDict

from langgraph.graph import END, START, StateGraph

from app.models.chat import (
    AIAnswerDraft,
    AIChatRequest,
    AIChatResponse,
    EvidenceReference,
    QuestionCategory,
)
from app.models.simulation import (
    ScenarioCompareRequest,
    ScenarioCompareResponse,
    ScenarioResult,
    SimulationRequest,
    SimulationResponse,
)
from app.services.company_pipeline import (
    ProcessedCompanyData,
    load_processed_company_data,
)
from app.services.groq_service import (
    AIResponseValidationError,
    generate_grounded_answer,
)
from app.services.retrieval_service import (
    classify_question,
    retrieve_company_information,
)
from app.services.simulation_engine import (
    SimulationValidationError,
    run_simulation,
    scenario_label,
)
from app.utils.evidence_formatter import build_evidence_references

_FILING_CITATION = re.compile(r"\bS\d+\b", re.IGNORECASE)


class SimulationContextValidationError(ValueError):
    pass


class AnalystState(TypedDict, total=False):
    request: AIChatRequest
    data: ProcessedCompanyData
    forced_category: QuestionCategory | None
    question: str
    category: QuestionCategory
    company_context: dict[str, Any]
    allowed_filing_ids: list[str]
    references: list[EvidenceReference]
    simulation_context: dict[str, Any] | None
    warnings: list[str]
    answer_draft: AIAnswerDraft
    response: AIChatResponse
    validation_feedback: str | None


def _receive_question(state: AnalystState) -> dict[str, str]:
    return {"question": state["request"].question.strip()}


def _classify(state: AnalystState) -> dict[str, QuestionCategory]:
    forced_category = state.get("forced_category")
    return {"category": forced_category or classify_question(state["question"])}


def _retrieve_company(state: AnalystState) -> dict[str, Any]:
    context, filing_ids = retrieve_company_information(
        state["data"], state["question"], state["category"]
    )
    return {
        "company_context": context,
        "allowed_filing_ids": filing_ids,
        "references": build_evidence_references(filing_ids, state["data"].filings),
    }


def _simulation_result(
    data: ProcessedCompanyData,
    request: SimulationRequest | ScenarioCompareRequest,
) -> SimulationResponse | ScenarioCompareResponse:
    if isinstance(request, ScenarioCompareRequest):
        results = [
            ScenarioResult(
                name=scenario.name,
                label=scenario_label(scenario.name),
                revenue_growth_adjustment_pct=scenario.revenue_growth_adjustment_pct,
                expense_change_pct=scenario.expense_change_pct,
                result=run_simulation(
                    data,
                    request.industry,
                    request.projection_years,
                    request.parameters,
                    scenario,
                ),
            )
            for scenario in request.scenarios
        ]
        return ScenarioCompareResponse(
            company=data.source.company,
            industry=request.industry,
            industry_label=results[0].result.industry_label,
            projection_years=request.projection_years,
            scenarios=results,
        )
    return run_simulation(
        data,
        request.industry,
        request.projection_years,
        request.parameters,
    )


def _retrieve_simulation(state: AnalystState) -> dict[str, Any]:
    if state["category"] != "simulation":
        return {"simulation_context": None}

    request = state["request"].simulation_request
    if request is None:
        return {
            "simulation_context": None,
            "warnings": [
                "No What-If simulation was run in this session. Run a simulation before requesting an explanation."
            ],
        }
    try:
        result = _simulation_result(state["data"], request)
    except SimulationValidationError as error:
        raise SimulationContextValidationError(
            "The supplied simulation assumptions are no longer valid. Run the simulation again."
        ) from error
    return {"simulation_context": result.model_dump(mode="json")}


def _build_context(state: AnalystState) -> dict[str, Any]:
    context = dict(state["company_context"])
    simulation_context = state.get("simulation_context")
    if simulation_context is not None:
        context["simulation_result_from_deterministic_engine"] = simulation_context
        is_comparison = "scenarios" in simulation_context
        context["simulation_comparison_available"] = is_comparison
        context["simulation_comparison_limitation"] = (
            "Compared scenarios change multiple assumptions together; they do not isolate the effect of an individual input."
            if is_comparison
            else "Only one simulation result is available; there is no comparative sensitivity analysis to rank input impact."
        )
    warnings = list(state.get("warnings", []))
    return {"company_context": context, "warnings": warnings}


def _route_category(state: AnalystState) -> Literal["unsupported", "retrieve_company"]:
    return "unsupported" if state["category"] == "unsupported" else "retrieve_company"


def _route_simulation(state: AnalystState) -> Literal["missing", "generate"]:
    if state["category"] == "simulation" and state.get("simulation_context") is None:
        return "missing"
    return "generate"


def _unsupported_response(state: AnalystState) -> dict[str, AIChatResponse]:
    return {
        "response": AIChatResponse(
            company=state["data"].source.company,
            category="unsupported",
            answer=(
                "I can answer questions about this company's filings, reported "
                "financials, data-quality findings, timeline, or a completed "
                "What-If simulation. I don't have evidence to answer this question."
            ),
            warnings=["The question is outside the available company-data scope."],
        )
    }


def _missing_simulation_response(state: AnalystState) -> dict[str, AIChatResponse]:
    return {
        "response": AIChatResponse(
            company=state["data"].source.company,
            category="simulation",
            answer=(
                "No What-If simulation results are available in this session. "
                "Please run a simulation first, then ask me to explain its "
                "assumptions or projected results."
            ),
            warnings=list(state.get("warnings", [])),
        )
    }


def _generate_answer(state: AnalystState) -> dict[str, AIAnswerDraft]:
    context = state["company_context"]
    if state.get("validation_feedback"):
        context = {
            **context,
            "internal_validation_feedback": state["validation_feedback"],
        }
    draft = generate_grounded_answer(
        state["question"],
        context,
        state["request"].conversation,
    )
    return {"answer_draft": draft}


def _validate_answer(state: AnalystState) -> dict[str, AIChatResponse]:
    draft = state["answer_draft"]
    allowed_ids = set(state.get("allowed_filing_ids", []))
    answer_text = " ".join([draft.answer, *draft.warnings])
    referenced_ids = list(
        dict.fromkeys(
            [*draft.evidence_ids, *_FILING_CITATION.findall(answer_text)]
        )
    )
    unknown_ids = sorted(set(referenced_ids) - allowed_ids)
    if unknown_ids:
        raise AIResponseValidationError(
            "The generated response referenced filing IDs that were not retrieved."
        )
    if allowed_ids and not referenced_ids:
        raise AIResponseValidationError(
            "The generated response omitted required filing evidence."
        )

    context_numbers: set[float] = set()
    negative_context_magnitudes: set[float] = set()

    def add_context_number(number: float) -> None:
        if math.isfinite(number):
            context_numbers.update({number, round(number, 1), round(number, 2)})
            if number < 0:
                magnitude = abs(number)
                negative_context_magnitudes.update(
                    {magnitude, round(magnitude, 1), round(magnitude, 2)}
                )

    def collect_numbers(value: Any) -> None:
        if isinstance(value, bool):
            return
        if isinstance(value, (int, float)) and math.isfinite(value):
            add_context_number(float(value))
        elif isinstance(value, dict):
            for nested in value.values():
                collect_numbers(nested)
        elif isinstance(value, list):
            for nested in value:
                collect_numbers(nested)
        elif isinstance(value, str):
            text = _FILING_CITATION.sub("", value)
            for token in re.findall(
                r"(?<![A-Za-z])[-+]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?",
                text,
            ):
                add_context_number(float(token.replace(",", "")))

    collect_numbers(state["company_context"])
    answer_for_number_check = _FILING_CITATION.sub("", answer_text)
    answer_for_number_check = re.sub(
        r"\b(?:FY\s*)?20\d{2}\s*[-–/]\s*(?:20)?\d{2}\b",
        "",
        answer_for_number_check,
        flags=re.IGNORECASE,
    )
    answer_for_number_check = re.sub(
        r"\b20\d{2}-\d{2}-\d{2}\b", "", answer_for_number_check
    )
    for match in re.finditer(
        r"(?<![A-Za-z])[-+]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?",
        answer_for_number_check,
    ):
        token = match.group()
        normalized_token = token.replace(",", "")
        number = float(normalized_token)
        if number in context_numbers:
            continue
        preceding_text = answer_for_number_check[max(0, match.start() - 50) : match.start()]
        describes_negative_magnitude = (
            number in negative_context_magnitudes
            and re.search(
                r"\b(?:loss(?:[- ]making)?|negative|declin(?:e|ed|ing)|"
                r"drop(?:ped)?|fell|decreas(?:e|ed|ing)|reduc(?:e|ed|ing))\b",
                preceding_text,
                re.IGNORECASE,
            )
        )
        if not describes_negative_magnitude:
            raise AIResponseValidationError(
                "The generated response included a numeric value absent from "
                f"retrieved data: {normalized_token}."
            )

    answer = draft.answer.strip()
    answer_citations = set(_FILING_CITATION.findall(answer))
    missing_inline_ids = [
        filing_id for filing_id in referenced_ids if filing_id not in answer_citations
    ]
    if missing_inline_ids:
        answer = f"{answer}\n\nSources: {', '.join(f'[{item}]' for item in missing_inline_ids)}"

    references_by_id = {
        reference.filing_id: reference
        for reference in state.get("references", [])
    }
    references = [
        references_by_id[filing_id]
        for filing_id in referenced_ids
        if filing_id in references_by_id
    ]
    return {
        "response": AIChatResponse(
            company=state["data"].source.company,
            category=state["category"],
            answer=answer,
            evidence_references=references,
            warnings=list(dict.fromkeys([*state.get("warnings", []), *draft.warnings])),
        )
    }


def _build_graph():
    workflow = StateGraph(AnalystState)
    workflow.add_node("receive_question", _receive_question)
    workflow.add_node("classify", _classify)
    workflow.add_node("retrieve_company", _retrieve_company)
    workflow.add_node("retrieve_simulation", _retrieve_simulation)
    workflow.add_node("build_context", _build_context)
    workflow.add_node("generate_answer", _generate_answer)
    workflow.add_node("validate_answer", _validate_answer)
    workflow.add_node("unsupported_response", _unsupported_response)
    workflow.add_node("missing_simulation_response", _missing_simulation_response)

    workflow.add_edge(START, "receive_question")
    workflow.add_edge("receive_question", "classify")
    workflow.add_conditional_edges(
        "classify",
        _route_category,
        {
            "unsupported": "unsupported_response",
            "retrieve_company": "retrieve_company",
        },
    )
    workflow.add_edge("retrieve_company", "retrieve_simulation")
    workflow.add_edge("retrieve_simulation", "build_context")
    workflow.add_conditional_edges(
        "build_context",
        _route_simulation,
        {
            "missing": "missing_simulation_response",
            "generate": "generate_answer",
        },
    )
    workflow.add_edge("generate_answer", "validate_answer")
    workflow.add_edge("validate_answer", END)
    workflow.add_edge("unsupported_response", END)
    workflow.add_edge("missing_simulation_response", END)
    return workflow.compile()


_ANALYST_GRAPH = _build_graph()


def run_analyst_workflow(
    request: AIChatRequest,
    forced_category: QuestionCategory | None = None,
) -> AIChatResponse:
    data = load_processed_company_data()
    initial_state = {
        "request": request,
        "data": data,
        "forced_category": forced_category,
    }
    validation_feedback = None
    for attempt in range(2):
        try:
            result = _ANALYST_GRAPH.invoke(
                {
                    **initial_state,
                    "validation_feedback": validation_feedback,
                }
            )
        except AIResponseValidationError:
            if attempt == 1:
                raise
            validation_feedback = (
                "The previous draft failed grounding validation. Rewrite it "
                "using only exact values from the supplied company data. Do "
                "not calculate or add figures, preserve negative signs, and "
                "label any negative amount expressed as a loss."
            )
        else:
            return result["response"]
    raise RuntimeError("The AI response retry loop ended unexpectedly.")

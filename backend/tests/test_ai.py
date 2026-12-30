import asyncio
import json
from types import SimpleNamespace

import httpx
import pytest
from groq import APIConnectionError, RateLimitError
from httpx import ASGITransport, AsyncClient

from app.core.config import get_settings
from app.main import app
from app.models.chat import AIAnswerDraft, AIChatRequest
from app.models.simulation import (
    ScenarioCompareRequest,
    SimulationRequest,
)
from app.services import ai_service, groq_service
from app.services.company_pipeline import load_processed_company_data
from app.services.groq_service import (
    AIResponseValidationError,
    GroqConfigurationError,
    GroqServiceError,
    generate_grounded_answer,
)
from app.services.retrieval_service import (
    classify_question,
    retrieve_company_information,
)
from app.services.simulation_engine import (
    get_parameter_config,
    run_simulation,
)


@pytest.fixture(autouse=True)
def clear_settings_cache():
    get_settings.cache_clear()
    yield
    get_settings.cache_clear()


def _parameters(data) -> dict[str, float]:
    config = get_parameter_config("manufacturing", data.financials)
    return {
        parameter.key: parameter.default_value
        for parameter in config.parameters
        if parameter.default_value is not None
    }


def test_question_categories_cover_company_financial_and_simulation_prompts():
    assert classify_question("Explain the company's financial journey") == "financials"
    assert classify_question("Which years reported losses?") == "financials"
    assert classify_question("Identify unusual financial changes") == "data_quality"
    assert classify_question("What are the company's financial risks?") == "risks"
    assert classify_question("Explain the What-If simulation results") == "simulation"
    assert classify_question("Who were the directors?") == "timeline"
    assert classify_question("What is the weather today?") == "unsupported"


def test_financial_retrieval_preserves_missing_values_and_revisions():
    data = load_processed_company_data()
    context, filing_ids = retrieve_company_information(
        data,
        "What revenue was reported in FY 2020-21?",
        "financials",
    )
    periods = context["financial_summary"]["periods"]
    missing = next(period for period in periods if period["financial_year"] == "2020-21")

    assert missing["is_missing"] is True
    assert missing["revenue_inr_lakh"] is None
    assert missing["profit_inr_lakh"] is None

    revised_context, revised_ids = retrieve_company_information(
        data,
        "Explain FY 2021-22 financial results",
        "financials",
    )
    revised_year = next(
        period
        for period in revised_context["financial_summary"]["periods"]
        if period["financial_year"] == "2021-22"
    )
    assert revised_year["filing_ids"] == ["S1171"]
    assert revised_year["revision_history_ids"] == ["S1166"]
    assert {"S1171", "S1166"}.issubset(revised_ids)
    assert "S1081" not in filing_ids
    assert all(
        not filing["duplicate"]
        for filing in revised_context["filing_records"]
    )
    assert all(
        anomaly["category"] != "duplicate_filing"
        for anomaly in revised_context["data_quality_findings"]
    )


def test_financial_range_retrieval_includes_intervening_and_missing_years():
    data = load_processed_company_data()
    context, _ = retrieve_company_information(
        data,
        "Explain the company's financial journey from FY2016-17 to FY2024-25",
        "financials",
    )
    periods = context["financial_summary"]["periods"]

    assert [period["financial_year"] for period in periods] == [
        period.financial_year for period in data.financials.periods
    ]
    missing = next(period for period in periods if period["financial_year"] == "2020-21")
    assert missing["is_missing"] is True
    assert missing["revenue_inr_lakh"] is None
    assert missing["profit_inr_lakh"] is None


def test_duplicate_and_missing_year_evidence_comes_from_dataset():
    data = load_processed_company_data()
    context, filing_ids = retrieve_company_information(
        data,
        "Identify duplicate filings and missing financial years",
        "data_quality",
    )
    duplicate_findings = [
        anomaly
        for anomaly in context["data_quality_findings"]
        if anomaly["category"] == "duplicate_filing"
    ]

    assert any("S1081" in anomaly["filing_ids"] for anomaly in duplicate_findings)
    assert "2020-21" in context["financial_summary"]["missing_financial_years"]
    assert "S1081" in filing_ids
    assert {"S1166", "S1171"}.issubset(filing_ids)
    assert any(
        anomaly["profit_sign_change"]
        for anomaly in context["data_quality_findings"]
        if anomaly["category"] == "profit_movement"
    )


def test_revenue_decline_context_uses_precomputed_values_and_no_cause():
    data = load_processed_company_data()
    context, filing_ids = retrieve_company_information(
        data,
        "Explain the FY2023-24 revenue decline",
        "financials",
    )
    periods = context["financial_summary"]["periods"]
    previous = next(period for period in periods if period["financial_year"] == "2022-23")
    current = next(period for period in periods if period["financial_year"] == "2023-24")
    movement = next(
        anomaly
        for anomaly in context["data_quality_findings"]
        if anomaly["category"] == "revenue_movement"
        and anomaly["financial_year"] == "2023-24"
    )

    assert previous["revenue_inr_lakh"] == 638
    assert current["revenue_inr_lakh"] == 8.91
    assert current["revenue_growth_pct"] is not None
    assert "do not establish a cause" in movement["explanation"]
    assert set(movement["filing_ids"]).issubset(filing_ids)
    assert context["financial_summary"]["financial_highlights"][
        "highest_reported_revenue_year"
    ] == "2024-25"


def test_ai_answer_cites_retrieved_filing_evidence(monkeypatch):
    def answer(_question, context, _conversation):
        assert "S1171" in context["allowed_filing_ids"]
        return AIAnswerDraft(
            answer="The selected FY 2021-22 accounts are the revised filing [S1171].",
            evidence_ids=["S1171"],
            warnings=[],
        )

    monkeypatch.setattr(ai_service, "generate_grounded_answer", answer)
    response = ai_service.run_analyst_workflow(
        AIChatRequest(question="Explain FY 2021-22 financial results")
    )

    assert response.category == "financials"
    assert [reference.filing_id for reference in response.evidence_references] == [
        "S1171"
    ]


def test_simulation_context_is_recomputed_by_the_existing_engine(monkeypatch):
    data = load_processed_company_data()
    parameters = _parameters(data)
    request = SimulationRequest(
        industry="manufacturing",
        projection_years=3,
        parameters=parameters,
    )
    actual = run_simulation(
        data,
        request.industry,
        request.projection_years,
        request.parameters,
    )
    captured = {}

    def answer(_question, context, _conversation):
        captured.update(context)
        return AIAnswerDraft(
            answer="The projected values are hypothetical and use the selected assumptions [S1266].",
            evidence_ids=["S1266"],
            warnings=[],
        )

    monkeypatch.setattr(ai_service, "generate_grounded_answer", answer)
    response = ai_service.run_analyst_workflow(
        AIChatRequest(
            question="Explain the What-If simulation results",
            simulation_request=request,
        )
    )

    simulated_context = captured["simulation_result_from_deterministic_engine"]
    assert simulated_context["projections"] == [
        year.model_dump(mode="json") for year in actual.projections
    ]
    assert "assumptions" in simulated_context
    assert response.category == "simulation"
    assert response.evidence_references[0].filing_id == "S1266"


def test_scenario_comparison_request_keeps_all_three_engine_scenarios():
    data = load_processed_company_data()
    payload = {
        "industry": "manufacturing",
        "projection_years": 1,
        "parameters": _parameters(data),
        "scenarios": [
            {
                "name": "conservative",
                "revenue_growth_adjustment_pct": -5,
                "expense_change_pct": 10,
            },
            {
                "name": "moderate",
                "revenue_growth_adjustment_pct": 0,
                "expense_change_pct": 0,
            },
            {
                "name": "optimistic",
                "revenue_growth_adjustment_pct": 5,
                "expense_change_pct": -5,
            },
        ],
    }
    request = AIChatRequest.model_validate(
        {
            "question": "Explain What-If scenarios",
            "simulation_request": payload,
        }
    )

    assert isinstance(request.simulation_request, ScenarioCompareRequest)
    result = ai_service._simulation_result(data, request.simulation_request)
    assert [scenario.name for scenario in result.scenarios] == [
        "conservative",
        "moderate",
        "optimistic",
    ]
    revenues = [
        scenario.result.projections[0].revenue_inr_lakh
        for scenario in result.scenarios
    ]
    assert revenues[0] < revenues[1] < revenues[2]


def test_missing_simulation_and_unsupported_questions_skip_groq(monkeypatch):
    def unexpected_call(*_args, **_kwargs):
        raise AssertionError("The model must not be called for these requests.")

    monkeypatch.setattr(ai_service, "generate_grounded_answer", unexpected_call)
    missing = ai_service.run_analyst_workflow(
        AIChatRequest(question="Explain the What-If simulation results")
    )
    unsupported = ai_service.run_analyst_workflow(
        AIChatRequest(question="What is the weather today?")
    )

    assert "run a simulation first" in missing.answer
    assert missing.warnings
    assert unsupported.category == "unsupported"
    assert unsupported.evidence_references == []


def test_generated_answer_with_unknown_filing_id_is_rejected(monkeypatch):
    monkeypatch.setattr(
        ai_service,
        "generate_grounded_answer",
        lambda *_args: AIAnswerDraft(
            answer="The company filed these accounts [S9999].",
            evidence_ids=["S9999"],
            warnings=[],
        ),
    )
    with pytest.raises(AIResponseValidationError, match="not retrieved"):
        ai_service.run_analyst_workflow(
            AIChatRequest(question="Explain the company's financial journey")
        )


def test_generated_answer_without_citations_is_rejected_after_one_retry(monkeypatch):
    calls = 0

    def answer(*_args):
        nonlocal calls
        calls += 1
        return AIAnswerDraft(
            answer="The company reported financial results.",
            evidence_ids=[],
            warnings=[],
        )

    monkeypatch.setattr(ai_service, "generate_grounded_answer", answer)
    with pytest.raises(
        AIResponseValidationError,
        match="omitted required filing evidence",
    ):
        ai_service.run_analyst_workflow(
            AIChatRequest(question="Explain the company's financial journey")
        )

    assert calls == 2


def test_workflow_retries_malformed_model_response_once(monkeypatch):
    calls = 0

    def answer(*_args):
        nonlocal calls
        calls += 1
        if calls == 1:
            raise AIResponseValidationError("Malformed model JSON.")
        return AIAnswerDraft(
            answer="FY2016-17 revenue was 18.4 lakh INR [S1014].",
            evidence_ids=["S1014"],
            warnings=[],
        )

    monkeypatch.setattr(ai_service, "generate_grounded_answer", answer)
    response = ai_service.run_analyst_workflow(
        AIChatRequest(question="Explain the company's financial journey")
    )

    assert calls == 2
    assert response.evidence_references[0].filing_id == "S1014"


def test_generated_answer_with_unretrieved_financial_figure_is_rejected(monkeypatch):
    monkeypatch.setattr(
        ai_service,
        "generate_grounded_answer",
        lambda *_args: AIAnswerDraft(
            answer="Revenue was ₹99,999 lakh [S1014].",
            evidence_ids=["S1014"],
            warnings=[],
        ),
    )
    with pytest.raises(AIResponseValidationError, match="numeric value absent"):
        ai_service.run_analyst_workflow(
            AIChatRequest(question="Explain the company's financial journey")
        )


def test_workflow_retries_once_after_grounding_validation_failure(monkeypatch):
    calls = []

    def answer(_question, context, _conversation):
        calls.append(context)
        if len(calls) == 1:
            return AIAnswerDraft(
                answer="Revenue was 9999 lakh [S1014].",
                evidence_ids=["S1014"],
                warnings=[],
            )
        return AIAnswerDraft(
            answer="FY2016-17 revenue was 18.4 lakh and the company reported a loss of 3.1 lakh [S1014].",
            evidence_ids=["S1014"],
            warnings=[],
        )

    monkeypatch.setattr(ai_service, "generate_grounded_answer", answer)
    response = ai_service.run_analyst_workflow(
        AIChatRequest(
            question="Explain the financial journey from FY2016-17 to FY2024-25"
        )
    )

    assert len(calls) == 2
    assert "internal_validation_feedback" not in calls[0]
    assert "internal_validation_feedback" in calls[1]
    assert "revenue was 18.4" in response.answer


@pytest.mark.parametrize(
    ("answer", "should_be_rejected"),
    [
        ("The company reported a loss of 3.1 lakh [S1014].", False),
        ("The company reported a profit of 3.1 lakh [S1014].", True),
    ],
)
def test_numeric_validation_preserves_negative_profit_meaning(
    monkeypatch,
    answer,
    should_be_rejected,
):
    monkeypatch.setattr(
        ai_service,
        "generate_grounded_answer",
        lambda *_args: AIAnswerDraft(
            answer=answer,
            evidence_ids=["S1014"],
            warnings=[],
        ),
    )
    request = AIChatRequest(question="What was the profit in FY 2016-17?")

    if should_be_rejected:
        with pytest.raises(AIResponseValidationError, match="numeric value absent"):
            ai_service.run_analyst_workflow(request)
    else:
        response = ai_service.run_analyst_workflow(request)
        assert "loss of 3.1" in response.answer


def test_groq_configuration_and_network_failures_are_explicit(monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "")
    monkeypatch.setenv("GROQ_MODEL", "")
    with pytest.raises(GroqConfigurationError, match="GROQ_API_KEY and GROQ_MODEL"):
        generate_grounded_answer("Question", {}, [])

    monkeypatch.setenv("GROQ_API_KEY", "test-key")
    monkeypatch.setenv("GROQ_MODEL", "configured-test-model")
    get_settings.cache_clear()

    class FailingCompletions:
        def create(self, **_kwargs):
            raise APIConnectionError(
                message="offline",
                request=httpx.Request("POST", "https://api.groq.com"),
            )

    fake_client = SimpleNamespace(
        chat=SimpleNamespace(completions=FailingCompletions())
    )
    monkeypatch.setattr(groq_service, "Groq", lambda **_kwargs: fake_client)
    with pytest.raises(GroqServiceError, match="could not complete"):
        generate_grounded_answer("Question", {}, [])


def test_malformed_groq_response_is_rejected(monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "test-key")
    monkeypatch.setenv("GROQ_MODEL", "openai/gpt-oss-120b")
    get_settings.cache_clear()
    fake_completion = SimpleNamespace(
        choices=[SimpleNamespace(message=SimpleNamespace(content="not JSON"))]
    )

    captured = {}

    def create(**kwargs):
        captured.update(kwargs)
        return fake_completion

    fake_client = SimpleNamespace(
        chat=SimpleNamespace(
            completions=SimpleNamespace(create=create)
        )
    )
    monkeypatch.setattr(groq_service, "Groq", lambda **_kwargs: fake_client)

    with pytest.raises(AIResponseValidationError, match="unsupported format"):
        generate_grounded_answer("Question", {}, [])
    schema = captured["response_format"]["json_schema"]["schema"]
    assert schema["required"] == ["answer", "evidence_ids", "warnings"]
    assert schema["additionalProperties"] is False
    assert captured["response_format"]["json_schema"]["strict"] is True


def test_valid_structured_groq_response_is_parsed(monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "test-key")
    monkeypatch.setenv("GROQ_MODEL", "openai/gpt-oss-120b")
    get_settings.cache_clear()
    content = json.dumps(
        {
            "answer": "Revenue was reported in FY2016-17 [S1014].",
            "evidence_ids": ["S1014"],
            "warnings": [],
        }
    )
    captured = {}
    fake_completion = SimpleNamespace(
        choices=[SimpleNamespace(message=SimpleNamespace(content=content))]
    )

    def create(**kwargs):
        captured.update(kwargs)
        return fake_completion

    fake_client = SimpleNamespace(
        chat=SimpleNamespace(completions=SimpleNamespace(create=create))
    )
    monkeypatch.setattr(groq_service, "Groq", lambda **_kwargs: fake_client)

    draft = generate_grounded_answer("Question", {}, [])

    assert draft.answer == "Revenue was reported in FY2016-17 [S1014]."
    assert draft.evidence_ids == ["S1014"]
    assert draft.warnings == []
    assert captured["response_format"]["type"] == "json_schema"


def test_missing_groq_response_fields_are_rejected(monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "test-key")
    monkeypatch.setenv("GROQ_MODEL", "openai/gpt-oss-120b")
    get_settings.cache_clear()
    content = json.dumps({"answer": "A response without evidence fields."})
    fake_completion = SimpleNamespace(
        choices=[SimpleNamespace(message=SimpleNamespace(content=content))]
    )
    fake_client = SimpleNamespace(
        chat=SimpleNamespace(
            completions=SimpleNamespace(
                create=lambda **_kwargs: fake_completion
            )
        )
    )
    monkeypatch.setattr(groq_service, "Groq", lambda **_kwargs: fake_client)

    with pytest.raises(AIResponseValidationError, match="unsupported format"):
        generate_grounded_answer("Question", {}, [])


def test_other_groq_models_use_json_object_mode(monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "test-key")
    monkeypatch.setenv("GROQ_MODEL", "configured-test-model")
    get_settings.cache_clear()
    content = json.dumps(
        {"answer": "Supported response.", "evidence_ids": [], "warnings": []}
    )
    captured = {}
    fake_completion = SimpleNamespace(
        choices=[SimpleNamespace(message=SimpleNamespace(content=content))]
    )

    def create(**kwargs):
        captured.update(kwargs)
        return fake_completion

    fake_client = SimpleNamespace(
        chat=SimpleNamespace(completions=SimpleNamespace(create=create))
    )
    monkeypatch.setattr(groq_service, "Groq", lambda **_kwargs: fake_client)

    generate_grounded_answer("Question", {}, [])

    assert captured["response_format"] == {"type": "json_object"}


def test_groq_rate_limit_keeps_retry_after_and_does_not_retry(monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "test-key")
    monkeypatch.setenv("GROQ_MODEL", "openai/gpt-oss-120b")
    get_settings.cache_clear()
    calls = 0
    request = httpx.Request("POST", "https://api.groq.com")
    response = httpx.Response(
        429,
        headers={"Retry-After": "17"},
        request=request,
    )

    class RateLimitedCompletions:
        def create(self, **_kwargs):
            nonlocal calls
            calls += 1
            raise RateLimitError(
                message="rate limited",
                response=response,
                body=None,
            )

    fake_client = SimpleNamespace(
        chat=SimpleNamespace(completions=RateLimitedCompletions())
    )
    monkeypatch.setattr(groq_service, "Groq", lambda **_kwargs: fake_client)

    with pytest.raises(GroqServiceError) as caught:
        generate_grounded_answer("Question", {}, [])

    assert caught.value.status_code == 429
    assert caught.value.retry_after == "17"
    assert calls == 1


def test_ai_api_reports_unconfigured_groq_without_crashing(monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "")
    monkeypatch.setenv("GROQ_MODEL", "")

    async def request():
        async with AsyncClient(
            transport=ASGITransport(app=app),
            base_url="http://test",
        ) as client:
            return await client.post(
                "/api/ai/analyze",
                json={"question": "Explain the financial journey"},
            )

    response = asyncio.run(request())
    assert response.status_code == 503
    assert "GROQ_API_KEY" in response.json()["detail"]


def test_explain_simulation_endpoint_requests_a_run_when_context_is_absent():
    async def request():
        async with AsyncClient(
            transport=ASGITransport(app=app),
            base_url="http://test",
        ) as client:
            return await client.post("/api/ai/explain-simulation", json={})

    response = asyncio.run(request())
    assert response.status_code == 200
    assert "run a simulation first" in response.json()["answer"]


def test_invalid_simulation_context_returns_validation_error_without_groq():
    async def request():
        async with AsyncClient(
            transport=ASGITransport(app=app),
            base_url="http://test",
        ) as client:
            return await client.post(
                "/api/ai/explain-simulation",
                json={
                    "simulation_request": {
                        "industry": "manufacturing",
                        "projection_years": 1,
                        "parameters": {"expected_revenue_growth_pct": 201},
                    }
                },
            )

    response = asyncio.run(request())
    assert response.status_code == 422
    assert "Run the simulation again" in response.json()["detail"]


def test_ai_api_returns_upstream_rate_limit_as_retryable_error(monkeypatch):
    from app.api.routes import chat as chat_routes

    def rate_limited(*_args, **_kwargs):
        raise GroqServiceError(
            "The AI service is temporarily rate-limited.",
            status_code=429,
            retry_after="17",
        )

    monkeypatch.setattr(chat_routes, "run_analyst_workflow", rate_limited)

    async def request():
        async with AsyncClient(
            transport=ASGITransport(app=app),
            base_url="http://test",
        ) as client:
            return await client.post(
                "/api/ai/chat",
                json={"question": "Explain the financial journey"},
                headers={"Origin": "http://localhost:5173"},
            )

    response = asyncio.run(request())
    assert response.status_code == 429
    assert "rate-limited" in response.json()["detail"]
    assert response.headers["retry-after"] == "17"
    assert "Retry-After" in response.headers["access-control-expose-headers"]


def test_ai_api_reports_invalid_response_without_crashing(monkeypatch):
    from app.api.routes import chat as chat_routes

    def invalid_response(*_args, **_kwargs):
        raise AIResponseValidationError("Invalid structured response.")

    monkeypatch.setattr(chat_routes, "run_analyst_workflow", invalid_response)

    async def request():
        async with AsyncClient(
            transport=ASGITransport(app=app),
            base_url="http://test",
        ) as client:
            return await client.post(
                "/api/ai/chat",
                json={"question": "Explain the financial journey"},
            )

    response = asyncio.run(request())
    assert response.status_code == 502
    assert "could not be validated" in response.json()["detail"]

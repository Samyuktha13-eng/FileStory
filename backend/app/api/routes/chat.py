from fastapi import APIRouter, HTTPException

from app.models.chat import (
    AIAnalyzeRequest,
    AIChatRequest,
    AIChatResponse,
    AIExplainSimulationRequest,
)
from app.services.ai_service import (
    SimulationContextValidationError,
    run_analyst_workflow,
)
from app.services.groq_service import (
    AIResponseValidationError,
    GroqConfigurationError,
    GroqServiceError,
)

router = APIRouter(tags=["AI analyst"])


def _run(
    request: AIChatRequest,
    force_simulation: bool = False,
) -> AIChatResponse:
    try:
        return run_analyst_workflow(
            request,
            forced_category="simulation" if force_simulation else None,
        )
    except GroqConfigurationError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
    except GroqServiceError as error:
        headers = (
            {"Retry-After": error.retry_after}
            if error.status_code == 429 and error.retry_after
            else None
        )
        raise HTTPException(
            status_code=error.status_code,
            detail=str(error),
            headers=headers,
        ) from error
    except SimulationContextValidationError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    except AIResponseValidationError as error:
        raise HTTPException(
            status_code=502,
            detail="The AI response could not be validated. Please try again.",
        ) from error


@router.post("/ai/chat", response_model=AIChatResponse)
@router.post("/chat", response_model=AIChatResponse, include_in_schema=False)
def chat(request: AIChatRequest) -> AIChatResponse:
    return _run(request)


@router.post("/ai/analyze", response_model=AIChatResponse)
def analyze(request: AIAnalyzeRequest) -> AIChatResponse:
    return _run(request)


@router.post("/ai/explain-simulation", response_model=AIChatResponse)
def explain_simulation(
    request: AIExplainSimulationRequest,
) -> AIChatResponse:
    return _run(request, force_simulation=True)


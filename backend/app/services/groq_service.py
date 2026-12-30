import json
import logging
from typing import Any

from groq import APIError, Groq, RateLimitError
from pydantic import ValidationError

from app.core.config import get_settings
from app.models.chat import AIAnswerDraft, ConversationMessage
from app.prompts.company_assistant_prompt import SYSTEM_PROMPT, build_user_prompt

logger = logging.getLogger(__name__)

MAX_CONTEXT_CHARS = 32000

_STRICT_ANSWER_RESPONSE_FORMAT = {
    "type": "json_schema",
    "json_schema": {
        "name": "file_story_ai_answer",
        "strict": True,
        "schema": {
            "type": "object",
            "properties": {
                "answer": {"type": "string"},
                "evidence_ids": {
                    "type": "array",
                    "items": {"type": "string"},
                },
                "warnings": {
                    "type": "array",
                    "items": {"type": "string"},
                },
            },
            "required": ["answer", "evidence_ids", "warnings"],
            "additionalProperties": False,
        },
    },
}

_STRICT_JSON_MODELS = {
    "openai/gpt-oss-20b",
    "openai/gpt-oss-120b",
}


class GroqConfigurationError(RuntimeError):
    pass


class GroqServiceError(RuntimeError):
    def __init__(
        self,
        message: str,
        status_code: int = 502,
        retry_after: str | None = None,
    ) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.retry_after = retry_after


def _response_format_for_model(model: str) -> dict[str, Any]:
    if model.casefold() in _STRICT_JSON_MODELS:
        return _STRICT_ANSWER_RESPONSE_FORMAT
    return {"type": "json_object"}


class AIResponseValidationError(RuntimeError):
    pass


def generate_grounded_answer(
    question: str,
    context: dict[str, Any],
    conversation: list[ConversationMessage],
) -> AIAnswerDraft:
    settings = get_settings()
    api_key = settings.groq_api_key.strip()
    model = settings.groq_model.strip()
    if not api_key or not model:
        raise GroqConfigurationError(
            "Configure GROQ_API_KEY and GROQ_MODEL in backend/.env to use the AI Analyst."
        )

    user_prompt = build_user_prompt(question, context, conversation)
    if len(user_prompt) > MAX_CONTEXT_CHARS:
        raise GroqServiceError(
            "The retrieved company context is too large to send safely. Narrow the question.",
            status_code=413,
        )

    try:
        client = Groq(
            api_key=api_key,
            timeout=30.0,
            max_retries=0,
        )
        completion = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt},
            ],
            reasoning_effort="low",
            temperature=0.2,
            max_completion_tokens=3000,
            response_format=_response_format_for_model(model),
        )
    except RateLimitError as error:
        logger.warning("Groq rate limit reached.")
        retry_after = error.response.headers.get("Retry-After")
        raise GroqServiceError(
            "The AI service is temporarily rate-limited. Please wait before trying again.",
            status_code=429,
            retry_after=retry_after,
        ) from error
    except APIError as error:
        logger.warning("Groq API request failed (%s).", type(error).__name__)
        raise GroqServiceError(
            "The AI service could not complete the request. Please try again later."
        ) from error

    content = completion.choices[0].message.content if completion.choices else None
    if not isinstance(content, str) or not content.strip():
        raise AIResponseValidationError("The AI service returned an empty response.")
    try:
        payload = json.loads(content)
        return AIAnswerDraft.model_validate(payload)
    except (json.JSONDecodeError, ValidationError) as error:
        raise AIResponseValidationError(
            "The AI service returned a response in an unsupported format."
        ) from error


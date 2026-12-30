from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.models.simulation import ScenarioCompareRequest, SimulationRequest


QuestionCategory = Literal[
    "company",
    "financials",
    "data_quality",
    "timeline",
    "risks",
    "simulation",
    "unsupported",
]


class ConversationMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)


class AIChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    conversation: list[ConversationMessage] = Field(default_factory=list, max_length=8)
    simulation_request: ScenarioCompareRequest | SimulationRequest | None = None

    @field_validator("question")
    @classmethod
    def validate_question_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Question must contain non-whitespace text.")
        return cleaned

    @model_validator(mode="before")
    @classmethod
    def accept_legacy_message(cls, value: object) -> object:
        if isinstance(value, dict) and "question" not in value and "message" in value:
            return {**value, "question": value["message"]}
        return value

    @model_validator(mode="after")
    def validate_context_size(self) -> "AIChatRequest":
        conversation_chars = sum(len(message.content) for message in self.conversation)
        if conversation_chars > 8000:
            raise ValueError("Conversation context must not exceed 8,000 characters.")
        if (
            self.simulation_request is not None
            and len(self.simulation_request.model_dump_json()) > 40000
        ):
            raise ValueError("Simulation context must not exceed 40,000 characters.")
        return self


class AIAnalyzeRequest(AIChatRequest):
    pass


class AIExplainSimulationRequest(AIChatRequest):
    question: str = Field(
        default="Explain the What-If simulation results and their assumptions.",
        min_length=1,
        max_length=2000,
    )


class EvidenceReference(BaseModel):
    filing_id: str
    label: str


class AIAnswerDraft(BaseModel):
    model_config = ConfigDict(extra="forbid")

    answer: str = Field(min_length=1, max_length=8000)
    evidence_ids: list[str] = Field(max_length=30)
    warnings: list[str] = Field(max_length=10)


class AIChatResponse(BaseModel):
    company: str
    category: QuestionCategory
    answer: str
    evidence_references: list[EvidenceReference] = Field(default_factory=list)
    warnings: list[str] = Field(default_factory=list)


from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import (
    anomalies,
    chat,
    company,
    filings,
    financials,
    forecast,
    simulation,
    timeline,
)
from app.core.config import get_settings

settings = get_settings()
app = FastAPI(
    title="FileStory API",
    description="Company filing intelligence, deterministic simulations, and evidence-grounded AI analysis.",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Retry-After"],
)

api_prefix = "/api"
app.include_router(company.router, prefix=api_prefix)
app.include_router(financials.router, prefix=api_prefix)
app.include_router(timeline.router, prefix=api_prefix)
app.include_router(anomalies.router, prefix=api_prefix)
app.include_router(filings.router, prefix=api_prefix)
app.include_router(simulation.router, prefix=api_prefix)
app.include_router(forecast.router, prefix=api_prefix)
app.include_router(chat.router, prefix=api_prefix)


@app.get("/health", tags=["health"])
async def health() -> dict[str, str]:
    return {"status": "ok", "environment": settings.app_env}


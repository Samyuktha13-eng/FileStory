from fastapi import HTTPException


def require_groq_api_key(api_key: str) -> str:
    if not api_key:
        raise HTTPException(status_code=503, detail="AI service is not configured.")
    return api_key


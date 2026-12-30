import asyncio

from httpx import ASGITransport, AsyncClient

from app.main import app


async def _request(method: str, path: str):
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as client:
        return await client.request(method, path)


def test_health_endpoint() -> None:
    response = asyncio.run(_request("GET", "/health"))

    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_data_endpoints_return_structured_actual_dataset_responses() -> None:
    expected_counts = {
        "/api/company": None,
        "/api/financials": 9,
        "/api/timeline": 19,
        "/api/anomalies": None,
        "/api/filings": 19,
    }
    responses = {
        path: asyncio.run(_request("GET", path)) for path in expected_counts
    }

    assert all(response.status_code == 200 for response in responses.values())
    assert responses["/api/company"].json()["is_fictional"] is True
    assert len(responses["/api/financials"].json()["periods"]) == 9
    assert len(responses["/api/timeline"].json()["events"]) == 19
    assert len(responses["/api/filings"].json()["filings"]) == 19
    assert responses["/api/anomalies"].json()["anomalies"]


def test_legacy_chat_path_uses_the_evidence_grounded_unsupported_response() -> None:
    async def post_chat():
        async with AsyncClient(
            transport=ASGITransport(app=app), base_url="http://test"
        ) as client:
            return await client.post("/api/chat", json={"message": "What is the weather?"})

    response = asyncio.run(post_chat())
    assert response.status_code == 200
    assert response.json()["category"] == "unsupported"

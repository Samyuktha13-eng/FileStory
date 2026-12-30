const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api")
  .replace(/\/$/, "");

export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly retryAfter: string | null,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    const detail = await response.text();
    let detailMessage = detail;
    if (detail) {
      try {
        const parsed: unknown = JSON.parse(detail);
        if (
          typeof parsed === "object" &&
          parsed !== null &&
          "detail" in parsed
        ) {
          const apiDetail = parsed.detail;
          detailMessage =
            typeof apiDetail === "string"
              ? apiDetail
              : JSON.stringify(apiDetail) ?? String(apiDetail);
        }
      } catch (reason: unknown) {
        if (!(reason instanceof SyntaxError)) throw reason;
      }
    }
    throw new ApiRequestError(
      `API request failed (${response.status} ${response.statusText})${detailMessage ? `: ${detailMessage}` : ""}`,
      response.status,
      response.headers.get("Retry-After"),
    );
  }

  return (await response.json()) as T;
}


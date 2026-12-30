# FileStory

FileStory is a company-intelligence application for turning company filing records into an auditable company story. The React frontend provides a responsive dashboard, financial charts, a filing-backed timeline, a filing/data-quality explorer, a deterministic What-If growth simulator, and an evidence-grounded AI Financial Strategy Analyst. The FastAPI backend provides deterministic normalization, analysis, and hypothetical projections; Groq is used only to explain retrieved evidence.

The supplied `filings.json` is preserved as received and copied to `frontend/public/data/filings.json` and `backend/data/filings.json`. The source explicitly notes that the company and all figures are fictional. No additional company data has been invented.

## Requirements

- Node.js 20+ and npm
- Python 3.10+

## Run the frontend

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

Vite serves the app at `http://localhost:5173`. `VITE_API_BASE_URL` defaults to `http://localhost:8000/api` and can be changed in `frontend/.env.local`.
The public landing page is served at `/`; select **Get Started** to open the workspace at `/app`. Existing feature routes remain directly accessible.

## Run the backend

In another terminal:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
Copy-Item .env.example .env
py -m uvicorn app.main:app --reload
```

The health check is `http://localhost:8000/health`; OpenAPI documentation is at `http://localhost:8000/docs`. The dashboard, What-If Simulator, and AI Analyst require the backend to be running.

Forecast history uses SQLite by default at `backend/data/forecast_history.sqlite3`. For local development, leave `DATABASE_URL` unset. The backend also loads the ignored project-root `.env.local` after `backend/.env`, so a locally pulled Neon `DATABASE_URL` can select PostgreSQL without copying or overwriting `backend/.env`. Operating-system environment variables take precedence over both files. PostgreSQL is selected only when `DATABASE_URL` is non-empty. If the root `.env.local` has a Neon URL but you want SQLite for one PowerShell session, run `$env:DATABASE_URL = ""` before starting Uvicorn.

For production, set `DATABASE_URL` in the backend host's private environment-variable settings to the Neon pooled connection URL (the hostname includes `-pooler`). Do not put it in a frontend `VITE_*` variable or commit it. The backend requires SSL for PostgreSQL connections. `DATABASE_URL_UNPOOLED` is not used by the application; reserve a direct URL for schema migration or administrative tooling. If `DATABASE_URL` is absent, the backend continues to use the configured SQLite path.

To enable model-generated answers, edit `backend/.env` and set:

```dotenv
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=your_currently_supported_groq_model_id
```

Choose a model ID currently supported by Groq for your account; the application intentionally does not assume a fixed model name. Keep `.env` local and never put the key in frontend configuration. Without these settings the data APIs and simulator continue to work, while requests that need Groq return a clear `503` configuration error.

To run the starter backend checks from `backend/`:

```powershell
py -m pytest -q
```

The tests cover the supplied dataset, normalization, duplicate/revision handling, calculations, anomalies, timeline, simulation inputs and scenarios, AI retrieval/workflow/validation, mocked Groq failures, and API response contracts. No real Groq key or external model call is required by the test suite.

## Architecture and responsibilities

```text
Original JSON
  -> backend loading, validation, normalization, duplicate and revision handling
  -> deterministic financial analysis, anomalies and timeline
  -> FastAPI data APIs (/api)
  -> React dashboard (overview, story, financials, filings & data quality)

Normalized financials + explicit user assumptions
  -> deterministic simulation engine
  -> FastAPI simulation APIs (/api/simulation)
  -> What-If dashboard (actuals remain separate from projections)

AI question + bounded conversation
  -> LangGraph classification and evidence retrieval
  -> deterministic simulation engine (only when simulation context is requested)
  -> evidence-grounded prompt -> Groq -> citation and numeric validation
  -> FastAPI AI response -> React AI Analyst
```

The backend loads and validates original JSON, normalizes dates and financial units, marks duplicates, applies revision selection, calculates financial periods, detects rule-based anomalies, and builds a timeline. Data-processing decisions and calculations are deterministic Python logic, not LLM work. The AI workflow retrieves from that processed dataset and invokes the existing deterministic simulation engine when a What-If explanation is requested.

### Major folders and files

- `frontend/public/data/`: static frontend assets, including the unchanged provided JSON sample.
- `frontend/src/components/`: reusable responsive layout, dashboard, Recharts visualizations, timeline, anomaly, filing-explorer, and common-state components.
- `frontend/src/components/simulation/`: industry parameter editor, actual-versus-projected charts, scenario comparison, and simulation results.
- `frontend/src/components/financials/ForecastMetricChart.tsx`: actual-versus-predicted revenue and profit visualizations; forecast values are separate from simulator projections.
- `frontend/src/components/ai/`: chat, evidence links, answer limitations, and current-company context.
- `frontend/src/pages/`: Overview, Company Story, Financials, Forecast Performance, Filings & Data Quality, What-If Simulator, and AI Analyst routes.
- `frontend/src/services/`: typed API helper and company, simulator, and AI services.
- `frontend/src/services/simulationService.ts` and `frontend/src/types/simulation.ts`: typed simulation API requests and responses.
- `frontend/src/services/forecastService.ts` and `frontend/src/types/forecast.ts`: typed forecast snapshot and actual-comparison contracts.
- `frontend/src/hooks/`: shared API-data context, financial access, persisted theme, session chat, and current-session simulation inputs.
- `frontend/src/types/ai.ts`: AI chat request/response and evidence-reference contracts.
- `frontend/src/types/`: TypeScript response types aligned with the FastAPI Pydantic models.
- `frontend/src/utils/`: INR/date formatting and small presentation helpers; financial calculations remain backend-owned.
- `frontend/src/App.tsx` and `main.tsx`: public landing route (`/`), workspace entry (`/app`), lazy-loaded feature routes, page transitions, and application entry point.
- `frontend/vite.config.ts`, `tailwind.config.js`, `postcss.config.js`, and `tsconfig*.json`: Vite, Tailwind CSS, PostCSS, and strict TypeScript configuration.
- `backend/data/`: unchanged supplied filing JSON for backend processing.
- `backend/app/api/routes/`: structured company, financial, timeline, anomaly, filing, simulator, and AI endpoints; `/api/chat` remains a compatibility alias for the AI chat route.
- `backend/app/core/`: environment-backed application configuration, including backend-only Groq settings.
- `backend/app/models/`: Pydantic request and response models for filings, company summary, financial periods, anomalies, timeline, simulation, and AI chat/evidence.
- `backend/app/models/forecast.py`: Pydantic response models for saved forecast runs and actual-versus-predicted comparisons.
- `backend/app/services/`: modular filing processing, deterministic financial calculations, anomaly detection, timeline generation, simulation, evidence retrieval, Groq calls, and LangGraph orchestration.
- `backend/app/services/forecast_service.py`: naïve baseline generation, chronological walk-forward records, immutable SQLite snapshot storage, and comparison calculations using current normalized actuals.
- `backend/app/prompts/company_assistant_prompt.py`: system prompt and bounded evidence-context formatting for grounded answers.
- `backend/app/services/ai_service.py`: LangGraph stages for receiving/classifying questions, retrieving company and simulator evidence, building context, generating, and validating answers.
- `backend/app/services/retrieval_service.py`: question classification and focused retrieval from the existing normalized company pipeline.
- `backend/app/services/groq_service.py`: server-only Groq client, response parsing, and provider/configuration error handling.
- `backend/app/api/routes/chat.py` and `backend/app/models/chat.py`: validated AI endpoints and structured response/evidence contracts.
- `backend/app/services/simulation_config.py` and `simulation_engine.py`: configurable industry assumptions and deterministic hypothetical projections, isolated from reported financial analysis.
- `backend/app/api/routes/simulation.py` and `backend/app/models/simulation.py`: validated industry, parameter, simulation, and scenario-comparison APIs.
- `backend/app/api/routes/forecast.py`: forecast-performance read and snapshot-generation endpoints.
- `backend/app/prompts/`: prompt-template placeholders kept separate from orchestration.
- `backend/app/utils/`: intended shared currency, date, and evidence helpers.
- `backend/app/main.py`: FastAPI app, CORS configuration, health check, and router registration.
- `backend/tests/`: actual-dataset tests for normalization, duplicate/revision handling, financial analysis, anomalies, timeline, and API responses.
- `frontend/.env.example` and `backend/.env.example`: local configuration examples only; neither contains a real API key.

## Data-engine behavior and endpoints

The original JSON remains unchanged. The duplicate S1081 row is retained and marked but excluded from analysis; revised S1171 is the primary FY 2021-22 record while S1166 remains in revision history. FY 2020-21 is represented as missing, not zero. Currency normalization uses the filing's declared rupees/lakhs/crores unit and returns INR lakh. Revenue movements at or above 50% and profit movements at or above 100% are flagged by deterministic rules without inferring causes. Loan chronology warnings do not assert transaction invalidity.

- `GET /api/company` — company metadata and data-quality counts.
- `GET /api/financials` — year-by-year INR-lakh values, growth, margins, profitability, missing years, and revision history.
- `GET /api/timeline` — chronological events retaining original filing IDs and records.
- `GET /api/anomalies` — rule-based findings with explanations and filing evidence.
- `GET /api/filings` — all original filings with normalized dates/values and duplicate/revision annotations.
- `GET /api/simulation/industries` — supported industry profiles.
- `GET /api/simulation/parameters/{industry}` — industry-specific parameter definitions and available defaults.
- `POST /api/simulation/run` — one deterministic hypothetical projection.
- `POST /api/simulation/compare` — conservative, moderate, and optimistic projections from editable scenario adjustments.
- `GET /api/forecast-performance` — compares current normalized financial actuals against the latest or requested saved forecast run (`?run_id=...`).
- `POST /api/forecast-performance/generate` — appends an immutable baseline snapshot containing chronological backtest values and a next-year reference forecast.
- `POST /api/ai/chat` — evidence-grounded company chat with bounded prior conversation and optional What-If inputs.
- `POST /api/ai/analyze` — evidence-grounded analysis using the same validated workflow.
- `POST /api/ai/explain-simulation` — explains the current deterministic simulator result; asks the user to run a simulation if none is supplied.
- `POST /api/chat` — compatibility alias for the AI chat endpoint.

### AI Analyst evidence and limitations

LangGraph runs explicit receive-question, classify, retrieve-company, retrieve-simulation, build-context, generate-answer, and validate-answer stages. Classification and retrieval use deterministic Python. The assistant receives only relevant company metadata, precomputed financial periods, anomaly findings, timeline events, filing summaries, and—when requested—results recomputed by the Python simulation engine. It does not receive the whole source JSON by default.

The AI response must cite filing IDs present in the retrieved evidence. The backend rejects unrecognized citation IDs, malformed model output, missing response fields, and numeric figures absent from the retrieved context. Groq strict JSON Schema output is used for supported GPT-OSS models; other configured models use JSON Object Mode. Invalid or ungrounded responses get at most one regeneration, while HTTP 429 errors are never automatically retried. The backend forwards `Retry-After` to the frontend. The prompt prohibits financial arithmetic and unsupported causal claims; missing financial values remain null and are not described as zero. The Groq API key stays on the backend. Unsupported questions and simulation explanations without a completed session simulation receive deterministic responses without calling Groq.

The supplied dataset contains one fictional demonstration company, so company selection is not available. Filing records do not establish why financial values changed. Simulator comparisons change multiple assumptions together and cannot isolate the causal effect of a single input; the analyst discloses that limitation. Answers remain model-generated interpretations of the supplied evidence and should not be treated as professional financial advice. Do not submit confidential personal or financial information to the chat.

### Forecast Performance

Forecast Performance is separate from the What-If Simulator. The backend currently has no trained ML forecasting model. Its explicitly labeled `naive_last_observation_v1` benchmark copies each metric's immediately preceding financial-year actual value; walk-forward predictions are generated chronologically and use no future observations. A missing prior year produces no prediction for the following year. This small, volatile history is not enough to claim reliable forecasting accuracy, so the baseline is exploratory only.

The page compares actual and predicted values in INR lakh. Difference is `actual - predicted`; percentage error is `abs(actual - predicted) / abs(actual) * 100`. Percentage error is `null` when an actual is missing or zero, and all missing values remain null rather than being treated as zero. Actual filing IDs and the prior-year filing IDs used as forecast evidence are retained in the response.

Generated forecast runs are append-only and retain their run ID, creation timestamp, model name, forecast values, and basis filing IDs. The API joins current normalized financial actuals to saved values when requested; a later filing can update the comparison without replacing the original prediction.

SQLite is the local-development default and uses `FORECAST_DATABASE_PATH` (default `backend/data/forecast_history.sqlite3`). When `DATABASE_URL` is configured, the same forecast tables and transactions are stored in Neon PostgreSQL instead. PostgreSQL table initialization uses idempotent `CREATE TABLE IF NOT EXISTS`; it does not drop or rewrite existing data. Both backends parameterize values and commit each snapshot atomically, rolling it back if any part of the insert fails.

For Render, add `DATABASE_URL` as a **private backend environment variable** and paste the pooled Neon connection URL from the Neon Console. Keep `GROQ_API_KEY` private there as well. With Neon selected, forecast history survives FastAPI process restarts and Render filesystem replacement because it is stored in PostgreSQL; local SQLite files are not automatically migrated to Neon. Do not set `FORECAST_DATABASE_PATH` expecting it to override a configured `DATABASE_URL`.

PostgreSQL unit tests use temporary SQLite databases and mocked PostgreSQL connections. The optional real Neon integration test runs only when `FILESTORY_TEST_POSTGRES_URL` is explicitly set; it must exactly match `DATABASE_URL` in the project-root `.env.local`, and `NEON_BRANCH_ID` must identify the approved isolated test branch. The production branch is rejected. Each run creates a uniquely named temporary schema and drops only that schema during cleanup. Keep connection credentials private and never commit them.

The shared company-data provider loads the five filing endpoints and surfaces API failures with a retry action; the simulator and AI Analyst call their own endpoints as needed. The AI chat keeps conversation history in application memory for the current browser session, limits the amount sent to the backend, and links cited IDs to a filtered filing explorer. On AI errors the user's question remains in the conversation and can be retried; 429 retries are held until the server's `Retry-After` interval (30 seconds when the header is absent). Rate limits do not trigger automatic retries. Simulation inputs are shared in memory between the What-If and AI pages; the AI backend reruns those inputs through the deterministic engine rather than trusting client-supplied projected values. Theme selection follows the OS preference on first use and persists when toggled. Chart animations and page transitions respect reduced-motion preferences. The frontend production bundle is route-split; chart functionality loads with the pages that use it.

The simulator uses the latest financial year with positive reported revenue as its baseline. If both revenue and profit are available, its default expense ratio is explicitly derived as `(revenue − profit) ÷ revenue`; this is a residual estimate, not a reported operating-expense breakdown. If that baseline cannot be derived, users must enter the ratio. Industry drivers are documented simplifications, additional investment is not included in projected profit, and all projection responses remain separate from actual history. Missing years are never imputed.

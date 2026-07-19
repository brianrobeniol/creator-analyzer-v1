# Architecture

Project Signal Version 1 is a modular full-stack SaaS MVP.

## Boundaries

- `frontend/` owns the user experience and calls the backend through JSON APIs.
- `backend/` owns authentication, persistence, report generation, and API contracts.
- `database/` owns the normalized SQL schema for Supabase/PostgreSQL deployment.
- `prompts/` stores reusable prompt strategy for iterative LLM development.

## Runtime

Local development uses SQLite so the project can run quickly without external services. Production should set `DATABASE_URL` to a Supabase PostgreSQL connection string.

The AI service uses deterministic fallback analysis when `OPENAI_API_KEY` is absent. This keeps demos and tests reliable while preserving the OpenAI integration path.

## Core Flow

1. User creates an account or logs in.
2. Frontend stores a bearer token in local storage for the MVP.
3. User submits a creator URL.
4. Backend detects platform and username, generates a creator draft, calls AI or fallback analysis, persists creator/report/score/project records, and returns a structured report.
5. User retrieves saved reports through `/api/history`.

## Future Expansion

The current data model leaves room for scouting, comparisons, creator CRM, verified social metrics, IP valuation, and investment recommendations without changing the Version 1 report contract.


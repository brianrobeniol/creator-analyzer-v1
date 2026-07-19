# Engineering Decisions

## ADR 001: Keep Version 1 focused

Project Signal Version 1 implements the Creator Monetization Analyzer only. CRM, payment, browser extension, scraping, RAG, vector search, and multi-user team permissions are intentionally out of scope.

## ADR 002: SQLite locally, PostgreSQL in production

SQLite reduces setup friction and makes the project demo-friendly. The SQL schema is written for Supabase/PostgreSQL so production deployment remains straightforward.

## ADR 003: Deterministic AI fallback

The backend can generate credible structured reports without an API key. This keeps tests deterministic, supports offline demos, and still allows real OpenAI calls in production.

## ADR 004: JWT auth for MVP

JWT bearer auth demonstrates authentication and protected APIs without adding external auth providers before the MVP needs them.


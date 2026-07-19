# Project Signal

Project Signal is an AI-powered creator intelligence platform for evaluating creators, identifying monetization opportunities, and saving structured creator reports.

Version 1 is the Creator Monetization Analyzer MVP.

## Stack

- Frontend: Next.js, React, TypeScript, TailwindCSS
- Backend: Python, FastAPI, Pydantic, SQLAlchemy
- Database: SQLite for local development, PostgreSQL/Supabase-ready schema
- AI: OpenAI-compatible service with deterministic local fallback

## Quick Start

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## MVP Flow

1. Create a user or log in.
2. Paste an Instagram, TikTok, YouTube, or creator website URL.
3. Generate an AI-powered creator report.
4. Review opportunity scoring and monetization recommendations.
5. Save and retrieve report history.

## Repository Structure

```text
project-signal/
  frontend/
  backend/
  database/
  docs/
  prompts/
  tests/
  scripts/
```


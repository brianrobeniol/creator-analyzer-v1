#!/usr/bin/env bash
set -euo pipefail

echo "Start the backend:"
echo "  cd backend && python3 -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt && uvicorn app.main:app --reload --port 8000"
echo
echo "Start the frontend:"
echo "  cd frontend && npm install && npm run dev"


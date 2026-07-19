#!/usr/bin/env bash
set -euo pipefail

API_BASE_URL="${API_BASE_URL:-http://localhost:8000}"
EMAIL="${EMAIL:-demo@suite06.co}"
PASSWORD="${PASSWORD:-projectsig06}"

TOKEN=$(curl -s -X POST "$API_BASE_URL/api/create-user" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Suite 06 Demo\",\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}" \
  | python3 -c 'import json,sys; print(json.load(sys.stdin)["access_token"])')

curl -s -X POST "$API_BASE_URL/api/analyze" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"creator_url":"https://www.instagram.com/chisomude/","save":true}' \
  | python3 -m json.tool


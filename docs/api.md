# API

Base URL: `http://localhost:8000`

## `POST /api/create-user`

Creates a user and returns a bearer token.

```json
{
  "name": "Brian Robeniol",
  "email": "brian@suite06.co",
  "password": "projectsig06"
}
```

## `POST /api/login`

Authenticates a user.

```json
{
  "email": "brian@suite06.co",
  "password": "projectsig06"
}
```

## `POST /api/analyze`

Requires bearer auth. Creates a creator profile and report.

```json
{
  "creator_url": "https://www.instagram.com/chisomude/",
  "save": true
}
```

## `GET /api/report/{id}`

Requires bearer auth. Retrieves one report.

## `POST /api/save-report`

Requires bearer auth. Saves or updates report status.

```json
{
  "report_id": "report-id",
  "notes": "Strong fit for owned audience pilot.",
  "status": "saved"
}
```

## `GET /api/history`

Requires bearer auth. Returns saved reports for the current user.


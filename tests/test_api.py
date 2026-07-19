from uuid import uuid4

from app.main import app
from fastapi.testclient import TestClient


def test_health() -> None:
    with TestClient(app) as client:
        response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_create_analyze_and_history_flow() -> None:
    email = f"suite06-test-{uuid4()}@example.com"
    with TestClient(app) as client:
        signup = client.post(
            "/api/create-user",
            json={"name": "Suite 06 Test", "email": email, "password": "projectsig06"},
        )
        assert signup.status_code == 201
        token = signup.json()["access_token"]

        analyze = client.post(
            "/api/analyze",
            headers={"Authorization": f"Bearer {token}"},
            json={"creator_url": "https://www.instagram.com/chisomude/", "save": True},
        )
        assert analyze.status_code == 200
        report = analyze.json()
        assert report["creator"]["username"] == "chisomude"
        assert 0 <= report["opportunity_score"] <= 100
        assert report["analysis"]["monetization_recommendations"]

        history = client.get("/api/history", headers={"Authorization": f"Bearer {token}"})
        assert history.status_code == 200
        assert history.json()[0]["report"]["id"] == report["id"]

import tempfile
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app


@pytest.fixture()
def client():
    with tempfile.TemporaryDirectory() as tmpdir:
        db_path = Path(tmpdir) / "test_calendar.db"
        engine = create_engine(
            f"sqlite:///{db_path}",
            connect_args={"check_same_thread": False},
        )
        TestingSessionLocal = sessionmaker(
            autocommit=False, autoflush=False, bind=engine
        )
        Base.metadata.create_all(bind=engine)

        def override_get_db():
            db = TestingSessionLocal()
            try:
                yield db
            finally:
                db.close()

        app.dependency_overrides[get_db] = override_get_db
        with TestClient(app) as test_client:
            yield test_client
        app.dependency_overrides.clear()
        engine.dispose()


def sample_event(**overrides):
    data = {
        "title": "Team Sync",
        "description": "Weekly standup meeting",
        "date": "2026-12-26",
        "start_time": "09:00",
        "end_time": "10:00",
        "category": "Meetings",
        "reminder_minutes": 15,
    }
    data.update(overrides)
    return data


def test_crud_lifecycle(client: TestClient):
    # Create
    res = client.post("/api/events", json=sample_event(title="  Morning Run  "))
    assert res.status_code == 201
    created = res.json()
    assert created["title"] == "Morning Run"
    event_id = created["id"]
    assert created["created_at"]
    assert created["updated_at"]

    # Read
    res = client.get(f"/api/events/{event_id}")
    assert res.status_code == 200
    assert res.json()["id"] == event_id

    # Update
    res = client.put(
        f"/api/events/{event_id}",
        json=sample_event(title="Evening Run", start_time="18:00", end_time="19:00"),
    )
    assert res.status_code == 200
    assert res.json()["title"] == "Evening Run"
    assert res.json()["start_time"] == "18:00"

    # Delete
    res = client.delete(f"/api/events/{event_id}")
    assert res.status_code == 204

    # Verify gone
    res = client.get(f"/api/events/{event_id}")
    assert res.status_code == 404


def test_not_found_errors(client: TestClient):
    assert client.get("/api/events/9999").status_code == 404
    assert client.put("/api/events/9999", json=sample_event()).status_code == 404
    assert client.delete("/api/events/9999").status_code == 404


def test_validation_errors(client: TestClient):
    # Blank title
    assert client.post("/api/events", json=sample_event(title="   ")).status_code == 422
    # Title too long
    assert (
        client.post("/api/events", json=sample_event(title="a" * 101)).status_code == 422
    )
    # end_time <= start_time
    assert (
        client.post(
            "/api/events", json=sample_event(start_time="10:00", end_time="10:00")
        ).status_code
        == 422
    )
    assert (
        client.post(
            "/api/events", json=sample_event(start_time="11:00", end_time="10:00")
        ).status_code
        == 422
    )
    # Invalid category
    assert (
        client.post("/api/events", json=sample_event(category="Invalid")).status_code
        == 422
    )
    # Invalid reminder
    assert (
        client.post("/api/events", json=sample_event(reminder_minutes=7)).status_code
        == 422
    )
    # Invalid date
    assert (
        client.post("/api/events", json=sample_event(date="2026-02-30")).status_code
        == 422
    )
    # Invalid time
    assert (
        client.post("/api/events", json=sample_event(start_time="25:00")).status_code
        == 422
    )


def test_filters_search_and_date_category_routes(client: TestClient):
    client.post(
        "/api/events",
        json=sample_event(title="Deep Work", date="2026-12-26", category="Work"),
    )
    client.post(
        "/api/events",
        json=sample_event(
            title="Work Lunch",
            date="2026-12-27",
            start_time="12:00",
            end_time="13:00",
            category="Meetings",
        ),
    )
    client.post(
        "/api/events",
        json=sample_event(
            title="Python Study",
            date="2026-12-28",
            start_time="14:00",
            end_time="16:00",
            category="Education",
        ),
    )

    # Combined filters
    res = client.get(
        "/api/events?start=2026-12-26&end=2026-12-27&q=work&category=Work"
    )
    assert res.status_code == 200
    data = res.json()
    assert len(data) == 1
    assert data[0]["title"] == "Deep Work"

    # By date
    res = client.get("/api/events/date/2026-12-27")
    assert res.status_code == 200
    assert [e["title"] for e in res.json()] == ["Work Lunch"]

    # Search
    res = client.get("/api/events/search?q=work")
    assert res.status_code == 200
    assert len(res.json()) == 2

    # By category
    res = client.get("/api/events/category/Education")
    assert res.status_code == 200
    assert [e["title"] for e in res.json()] == ["Python Study"]

    # Invalid category on static route
    assert client.get("/api/events/category/Unknown").status_code == 422


def test_upcoming_events(client: TestClient):
    client.post(
        "/api/events",
        json=sample_event(
            title="Past Today", date="2026-12-26", start_time="08:00", end_time="09:00"
        ),
    )
    client.post(
        "/api/events",
        json=sample_event(
            title="Already Started",
            date="2026-12-26",
            start_time="10:00",
            end_time="11:00",
        ),
    )
    client.post(
        "/api/events",
        json=sample_event(
            title="Later Today", date="2026-12-26", start_time="10:30", end_time="11:30"
        ),
    )
    client.post(
        "/api/events",
        json=sample_event(
            title="Tomorrow Event",
            date="2026-12-27",
            start_time="09:00",
            end_time="10:00",
        ),
    )

    res = client.get("/api/events/upcoming?from_date=2026-12-26&from_time=10:00&limit=5")
    assert res.status_code == 200
    titles = [e["title"] for e in res.json()]
    assert titles == ["Later Today", "Tomorrow Event"]

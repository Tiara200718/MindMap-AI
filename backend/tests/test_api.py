"""API integration tests for MindMap AI Flask backend."""

import sys
from pathlib import Path
import pytest

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app import create_app  # noqa: E402


@pytest.fixture()
def client(tmp_path: Path):
    data_file = tmp_path / "test_mindmaps.json"
    app = create_app(
        {
            "TESTING": True,
            "LOCAL_DATA_FILE": str(data_file),
            "AI_PROVIDER": "mock",
            "STORAGE_BACKEND": "local",
        }
    )
    with app.test_client() as test_client:
        yield test_client


def test_health_check(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.get_json()
    assert body["status"] == "ok"
    assert body["aiProvider"] == "mock"


def test_generate_mindmap_success_and_validation(client):
    bad = client.post("/api/mindmaps/generate", json={"topic": "  "})
    assert bad.status_code == 400

    bad_diff = client.post(
        "/api/mindmaps/generate",
        json={"topic": "Photosynthesis", "subject": "Biology", "difficulty": "Expert"},
    )
    assert bad_diff.status_code == 400

    ok = client.post(
        "/api/mindmaps/generate",
        json={
            "topic": "Neural Networks",
            "subject": "Computer Science",
            "difficulty": "Intermediate",
        },
    )
    assert ok.status_code == 200
    mindmap = ok.get_json()["mindmap"]
    assert mindmap["topic"] == "Neural Networks"
    assert len(mindmap["nodes"]) >= 5
    assert len(mindmap["edges"]) >= 4
    assert "sections" in mindmap["notes"]


def test_mindmap_crud_lifecycle(client):
    gen = client.post(
        "/api/mindmaps/generate",
        json={
            "topic": "Quantum Mechanics",
            "subject": "Physics",
            "difficulty": "Advanced",
        },
    )
    generated = gen.get_json()["mindmap"]

    # Save
    save_res = client.post("/api/mindmaps", json=generated)
    assert save_res.status_code == 201
    saved = save_res.get_json()["mindmap"]
    map_id = saved["id"]

    # List + Search
    list_res = client.get("/api/mindmaps?search=Quantum")
    assert list_res.status_code == 200
    assert list_res.get_json()["count"] == 1

    # Get single
    get_res = client.get(f"/api/mindmaps/{map_id}")
    assert get_res.status_code == 200
    assert get_res.get_json()["mindmap"]["title"] == "Quantum Mechanics"

    # Update / Rename
    upd_res = client.put(
        f"/api/mindmaps/{map_id}", json={"title": "Quantum Mechanics Exam Prep"}
    )
    assert upd_res.status_code == 200
    assert upd_res.get_json()["mindmap"]["title"] == "Quantum Mechanics Exam Prep"

    # Delete
    del_res = client.delete(f"/api/mindmaps/{map_id}")
    assert del_res.status_code == 200
    assert del_res.get_json()["deleted"] is True

    # Verify deleted
    missing = client.get(f"/api/mindmaps/{map_id}")
    assert missing.status_code == 404


def test_regenerate_branch_and_assistant_and_notes(client):
    regen = client.post(
        "/api/mindmaps/regenerate-branch",
        json={
            "topic": "Operating Systems",
            "branchLabel": "Memory Management",
            "parentId": "branch-2",
            "subject": "Computer Science",
            "difficulty": "Intermediate",
            "branchColor": "#06B6D4",
        },
    )
    assert regen.status_code == 200
    regen_data = regen.get_json()
    assert len(regen_data["nodes"]) == 3
    assert len(regen_data["edges"]) == 3

    for mode in ("explain", "examples", "summary", "questions"):
        ares = client.post(
            "/api/assistant/query",
            json={
                "concept": "Backpropagation",
                "mode": mode,
                "topic": "Neural Networks",
                "difficulty": "Intermediate",
            },
        )
        assert ares.status_code == 200
        assert ares.get_json()["mode"] == mode

    notes_res = client.post(
        "/api/mindmaps/notes",
        json={
            "title": "Test Map",
            "topic": "Test Topic",
            "subject": "Science",
            "difficulty": "Beginner",
            "nodes": [
                {"id": "root", "data": {"label": "Test Topic", "level": 0, "summary": "Root summary"}},
                {"id": "b1", "data": {"label": "Branch 1", "level": 1, "color": "#8B5CF6", "parentId": "root"}},
                {"id": "c1", "data": {"label": "Child 1", "level": 2, "parentId": "b1", "explanation": "Detail"}},
            ],
        },
    )
    assert notes_res.status_code == 200
    assert len(notes_res.get_json()["notes"]["sections"]) == 1

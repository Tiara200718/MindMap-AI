"""Input validation helpers for MindMap AI REST API."""

from typing import Any

VALID_DIFFICULTIES = {"Beginner", "Intermediate", "Advanced"}
VALID_ASSISTANT_MODES = {"explain", "examples", "summary", "questions"}


class ValidationError(ValueError):
    """Raised when request payload fails validation."""


def require_json_body(data: Any) -> dict[str, Any]:
    """Ensure request payload is a JSON object."""
    if not isinstance(data, dict):
        raise ValidationError("Request body must be a JSON object.")
    return data


def validate_non_empty_string(value: Any, field_name: str, max_length: int = 200) -> str:
    """Validate and trim a required string field."""
    if not isinstance(value, str) or not value.strip():
        raise ValidationError(f"'{field_name}' must be a non-empty string.")
    cleaned = value.strip()
    if len(cleaned) > max_length:
        raise ValidationError(
            f"'{field_name}' must be at most {max_length} characters."
        )
    return cleaned


def validate_generate_payload(data: Any) -> tuple[str, str, str]:
    """Validate mind map generation payload."""
    body = require_json_body(data)
    topic = validate_non_empty_string(body.get("topic"), "topic", max_length=160)
    subject = validate_non_empty_string(
        body.get("subject", "General"), "subject", max_length=80
    )
    difficulty = body.get("difficulty", "Intermediate")
    if difficulty not in VALID_DIFFICULTIES:
        raise ValidationError(
            f"'difficulty' must be one of: {', '.join(sorted(VALID_DIFFICULTIES))}."
        )
    return topic, subject, difficulty


def validate_mindmap_save_payload(data: Any) -> dict[str, Any]:
    """Validate payload for creating or updating a saved mind map."""
    body = require_json_body(data)
    title = validate_non_empty_string(
        body.get("title") or body.get("topic"), "title", max_length=180
    )
    topic = validate_non_empty_string(
        body.get("topic") or title, "topic", max_length=180
    )
    subject = validate_non_empty_string(
        body.get("subject", "General"), "subject", max_length=80
    )
    difficulty = body.get("difficulty", "Intermediate")
    if difficulty not in VALID_DIFFICULTIES:
        difficulty = "Intermediate"

    nodes = body.get("nodes")
    edges = body.get("edges")
    if not isinstance(nodes, list) or len(nodes) == 0:
        raise ValidationError("'nodes' must be a non-empty list.")
    if not isinstance(edges, list):
        raise ValidationError("'edges' must be a list.")

    notes = body.get("notes")
    if notes is not None and not isinstance(notes, dict):
        raise ValidationError("'notes' must be an object when provided.")

    return {
        "id": body.get("id"),
        "title": title,
        "topic": topic,
        "subject": subject,
        "difficulty": difficulty,
        "nodes": nodes,
        "edges": edges,
        "notes": notes or {},
        "summary": body.get("summary", ""),
    }


def validate_assistant_payload(data: Any) -> dict[str, str]:
    """Validate AI Learning Assistant query payload."""
    body = require_json_body(data)
    concept = validate_non_empty_string(body.get("concept"), "concept", max_length=180)
    mode = body.get("mode", "explain")
    if mode not in VALID_ASSISTANT_MODES:
        raise ValidationError(
            f"'mode' must be one of: {', '.join(sorted(VALID_ASSISTANT_MODES))}."
        )
    topic = validate_non_empty_string(
        body.get("topic", concept), "topic", max_length=180
    )
    difficulty = body.get("difficulty", "Intermediate")
    if difficulty not in VALID_DIFFICULTIES:
        difficulty = "Intermediate"
    context = str(body.get("context", "") or "")[:1000]
    return {
        "concept": concept,
        "mode": mode,
        "topic": topic,
        "difficulty": difficulty,
        "context": context,
    }

"""MindMap generation and CRUD REST endpoints."""

from flask import Blueprint, current_app, jsonify, request
from utils.validation import (
    ValidationError,
    require_json_body,
    validate_generate_payload,
    validate_mindmap_save_payload,
    validate_non_empty_string,
)

mindmaps_bp = Blueprint("mindmaps", __name__, url_prefix="/api/mindmaps")


def _ai():
    return current_app.extensions["ai_provider"]


def _repo():
    return current_app.extensions["mindmap_repo"]


def _user_id() -> str:
    raw = request.headers.get("X-User-Id", "").strip()
    return raw[:128] if raw else "default-user"


@mindmaps_bp.post("/generate")
def generate_mindmap():
    """Generate a hierarchical mind map from topic, subject, and difficulty."""
    try:
        topic, subject, difficulty = validate_generate_payload(
            request.get_json(silent=True)
        )
    except ValidationError as exc:
        return jsonify({"error": str(exc)}), 400

    mindmap = _ai().generate_mindmap(topic=topic, subject=subject, difficulty=difficulty)
    return jsonify({"mindmap": mindmap}), 200


@mindmaps_bp.post("/regenerate-branch")
def regenerate_branch():
    """Regenerate subtopics for a selected branch."""
    try:
        body = require_json_body(request.get_json(silent=True))
        topic = validate_non_empty_string(body.get("topic"), "topic", max_length=160)
        branch_label = validate_non_empty_string(
            body.get("branchLabel"), "branchLabel", max_length=160
        )
        parent_id = validate_non_empty_string(
            body.get("parentId"), "parentId", max_length=120
        )
        subject = validate_non_empty_string(
            body.get("subject", "General"), "subject", max_length=80
        )
        difficulty = str(body.get("difficulty", "Intermediate"))
        branch_color = str(body.get("branchColor", "#06B6D4"))
    except ValidationError as exc:
        return jsonify({"error": str(exc)}), 400

    result = _ai().regenerate_branch(
        topic=topic,
        branch_label=branch_label,
        subject=subject,
        difficulty=difficulty,
        branch_color=branch_color,
        parent_id=parent_id,
    )
    return jsonify(result), 200


@mindmaps_bp.post("/notes")
def generate_notes():
    """Generate structured revision notes from mind map nodes."""
    try:
        body = require_json_body(request.get_json(silent=True))
        title = validate_non_empty_string(
            body.get("title") or body.get("topic"), "title", max_length=180
        )
        topic = validate_non_empty_string(
            body.get("topic") or title, "topic", max_length=180
        )
        subject = validate_non_empty_string(
            body.get("subject", "General"), "subject", max_length=80
        )
        difficulty = str(body.get("difficulty", "Intermediate"))
        nodes = body.get("nodes")
        if not isinstance(nodes, list) or len(nodes) == 0:
            raise ValidationError("'nodes' must be a non-empty list.")
    except ValidationError as exc:
        return jsonify({"error": str(exc)}), 400

    notes = _ai().generate_revision_notes(
        title=title,
        topic=topic,
        subject=subject,
        difficulty=difficulty,
        nodes=nodes,
    )
    return jsonify({"notes": notes}), 200


@mindmaps_bp.get("")
def list_mindmaps():
    """Fetch all saved mind maps with optional search and subject filter."""
    search = request.args.get("search", "")
    subject = request.args.get("subject", "")
    items = _repo().list_all(search=search, subject=subject, user_id=_user_id())
    return jsonify({"mindmaps": items, "count": len(items)}), 200


@mindmaps_bp.post("")
def save_mindmap():
    """Save a new or existing mind map."""
    try:
        payload = validate_mindmap_save_payload(request.get_json(silent=True))
    except ValidationError as exc:
        return jsonify({"error": str(exc)}), 400

    saved = _repo().save(payload, user_id=_user_id())
    return jsonify({"mindmap": saved}), 201


@mindmaps_bp.get("/<map_id>")
def get_mindmap(map_id: str):
    """Fetch a single saved mind map by ID."""
    item = _repo().get(map_id, user_id=_user_id())
    if item is None:
        return jsonify({"error": "Mind map not found."}), 404
    return jsonify({"mindmap": item}), 200


@mindmaps_bp.route("/<map_id>", methods=["PUT", "PATCH"])
def update_mindmap(map_id: str):
    """Update a saved mind map (title, nodes, edges, notes, etc.)."""
    try:
        body = require_json_body(request.get_json(silent=True))
    except ValidationError as exc:
        return jsonify({"error": str(exc)}), 400

    if "title" in body:
        try:
            body["title"] = validate_non_empty_string(
                body["title"], "title", max_length=180
            )
        except ValidationError as exc:
            return jsonify({"error": str(exc)}), 400

    updated = _repo().update(map_id, body, user_id=_user_id())
    if updated is None:
        return jsonify({"error": "Mind map not found."}), 404
    return jsonify({"mindmap": updated}), 200


@mindmaps_bp.delete("/<map_id>")
def delete_mindmap(map_id: str):
    """Delete a saved mind map by ID."""
    removed = _repo().delete(map_id, user_id=_user_id())
    if not removed:
        return jsonify({"error": "Mind map not found."}), 404
    return jsonify({"deleted": True, "id": map_id}), 200

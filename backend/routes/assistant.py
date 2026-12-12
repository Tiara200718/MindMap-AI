"""AI Learning Assistant REST endpoint."""

from flask import Blueprint, current_app, jsonify, request
from utils.validation import ValidationError, validate_assistant_payload

assistant_bp = Blueprint("assistant", __name__, url_prefix="/api/assistant")


@assistant_bp.post("/query")
def query_assistant():
    """Generate simple explanations, worked examples, summaries, or revision questions."""
    try:
        params = validate_assistant_payload(request.get_json(silent=True))
    except ValidationError as exc:
        return jsonify({"error": str(exc)}), 400

    ai_provider = current_app.extensions["ai_provider"]
    response = ai_provider.assistant_query(**params)
    return jsonify(response), 200

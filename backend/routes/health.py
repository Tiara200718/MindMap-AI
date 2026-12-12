"""Health check endpoint."""

from datetime import datetime, timezone
from flask import Blueprint, current_app, jsonify

health_bp = Blueprint("health", __name__)


@health_bp.get("/api/health")
def health_check():
    """Return service status and active provider metadata."""
    return jsonify(
        {
            "status": "ok",
            "service": "MindMap AI API",
            "aiProvider": current_app.config.get("AI_PROVIDER_NAME", "mock"),
            "storageBackend": current_app.config.get("STORAGE_BACKEND_NAME", "local"),
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
    )

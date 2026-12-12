"""Flask application factory and development server entrypoint."""

import sys
from pathlib import Path
from typing import Any

from flask import Flask, jsonify
from flask_cors import CORS

# Ensure backend directory is importable regardless of launch working directory
BACKEND_DIR = Path(__file__).resolve().parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from config import Config  # noqa: E402
from providers import get_ai_provider  # noqa: E402
from routes.assistant import assistant_bp  # noqa: E402
from routes.health import health_bp  # noqa: E402
from routes.mindmaps import mindmaps_bp  # noqa: E402
from storage import get_repository  # noqa: E402


def create_app(test_config: dict[str, Any] | None = None) -> Flask:
    """Create and configure the MindMap AI Flask application."""
    app = Flask(__name__)

    if test_config:
        app.config.update(test_config)

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": app.config.get("CORS_ORIGINS", Config.CORS_ORIGINS)
            }
        },
    )

    data_file = app.config.get("LOCAL_DATA_FILE", Config.LOCAL_DATA_FILE)
    ai_provider_name = app.config.get("AI_PROVIDER", Config.AI_PROVIDER)
    storage_backend = app.config.get("STORAGE_BACKEND", Config.STORAGE_BACKEND)

    app.config["AI_PROVIDER_NAME"] = ai_provider_name
    app.config["STORAGE_BACKEND_NAME"] = storage_backend

    app.extensions["ai_provider"] = get_ai_provider(ai_provider_name)
    app.extensions["mindmap_repo"] = get_repository(
        backend=storage_backend, data_file=Path(data_file)
    )

    app.register_blueprint(health_bp)
    app.register_blueprint(mindmaps_bp)
    app.register_blueprint(assistant_bp)

    @app.errorhandler(404)
    def not_found(_err):
        return jsonify({"error": "Endpoint or resource not found."}), 404

    @app.errorhandler(405)
    def method_not_allowed(_err):
        return jsonify({"error": "HTTP method not allowed."}), 405

    @app.errorhandler(500)
    def internal_error(_err):
        return jsonify({"error": "Unexpected internal server error."}), 500

    return app


if __name__ == "__main__":
    application = create_app()
    application.run(host="0.0.0.0", port=Config.PORT, debug=Config.FLASK_ENV == "development")

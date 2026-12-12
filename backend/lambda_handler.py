"""AWS Lambda handler for MindMap AI (API Gateway HTTP API v2 & REST API v1).

Routes mind map generation, CRUD persistence (DynamoDB or local JSON),
AI assistant queries, and revision notes without requiring Flask/WSGI overhead in Lambda.
"""

import base64
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

BACKEND_DIR = Path(__file__).resolve().parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from providers import get_ai_provider  # noqa: E402
from providers.base import AIProvider  # noqa: E402
from storage import get_repository  # noqa: E402
from storage.base import DEFAULT_USER_ID, MindMapRepository  # noqa: E402
from utils.validation import (  # noqa: E402
    ValidationError,
    require_json_body,
    validate_assistant_payload,
    validate_generate_payload,
    validate_mindmap_save_payload,
    validate_non_empty_string,
)


def _allowed_origins() -> list[str]:
    raw = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    return [o.strip() for o in raw.split(",") if o.strip()]


def _cors_headers(request_headers: dict[str, str]) -> dict[str, str]:
    origins = _allowed_origins()
    req_origin = ""
    for k, v in request_headers.items():
        if k.lower() == "origin":
            req_origin = str(v).strip()
            break

    allow_origin = origins[0] if origins else "http://localhost:5173"
    if "*" in origins:
        allow_origin = "*"
    elif req_origin and req_origin in origins:
        allow_origin = req_origin

    return {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": allow_origin,
        "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type,Authorization,X-User-Id",
        "Vary": "Origin",
    }


def _json_response(
    status_code: int, body: dict[str, Any], headers: dict[str, str]
) -> dict[str, Any]:
    return {
        "statusCode": status_code,
        "headers": headers,
        "body": json.dumps(body, ensure_ascii=False),
    }


def _parse_json_body(event: dict[str, Any]) -> Any:
    raw_body = event.get("body")
    if raw_body is None or raw_body == "":
        return None
    if event.get("isBase64Encoded"):
        raw_body = base64.b64decode(raw_body).decode("utf-8")
    try:
        return json.loads(raw_body)
    except json.JSONDecodeError as exc:
        raise ValidationError("Malformed JSON request body.") from exc


def _extract_method_and_path(event: dict[str, Any]) -> tuple[str, str]:
    # API Gateway HTTP API v2
    http_ctx = event.get("requestContext", {}).get("http")
    if isinstance(http_ctx, dict):
        method = str(http_ctx.get("method", "GET")).upper()
        path = str(event.get("rawPath") or http_ctx.get("path") or "/")
    else:
        # API Gateway REST API v1
        method = str(event.get("httpMethod", "GET")).upper()
        path = str(event.get("path") or "/")

    # Normalize optional stage prefix (e.g., /dev/api/... -> /api/...)
    api_idx = path.find("/api/")
    if api_idx > 0:
        path = path[api_idx:]
    elif path.endswith("/api"):
        path = "/api"
    return method, path.rstrip("/") or "/"


def _extract_user_id(event: dict[str, Any], headers: dict[str, str]) -> str:
    claims = (
        event.get("requestContext", {})
        .get("authorizer", {})
        .get("jwt", {})
        .get("claims", {})
    )
    if isinstance(claims, dict) and claims.get("sub"):
        return str(claims["sub"])[:128]

    for k, v in headers.items():
        if k.lower() == "x-user-id" and str(v).strip():
            return str(v).strip()[:128]
    return DEFAULT_USER_ID


class MindMapLambdaApp:
    """Testable Lambda application wrapping AIProvider and MindMapRepository."""

    def __init__(
        self,
        ai_provider: AIProvider | None = None,
        repository: MindMapRepository | None = None,
    ) -> None:
        self.ai_provider = ai_provider or get_ai_provider()
        self.repository = repository or get_repository()

    def handle(self, event: dict[str, Any], _context: Any = None) -> dict[str, Any]:
        req_headers = event.get("headers") or {}
        cors = _cors_headers(req_headers)
        method, path = _extract_method_and_path(event)

        if method == "OPTIONS":
            return {"statusCode": 204, "headers": cors, "body": ""}

        user_id = _extract_user_id(event, req_headers)
        query_params = event.get("queryStringParameters") or {}

        try:
            # 1. Health Check
            if method == "GET" and path == "/api/health":
                return _json_response(
                    200,
                    {
                        "status": "ok",
                        "service": "MindMap AI Lambda API",
                        "aiProvider": getattr(self.ai_provider, "provider_name", "mock"),
                        "storageBackend": os.getenv("STORAGE_BACKEND", "dynamodb"),
                        "timestamp": datetime.now(timezone.utc).isoformat(),
                    },
                    cors,
                )

            # 2. Generate Mind Map
            if method == "POST" and path == "/api/mindmaps/generate":
                body = _parse_json_body(event)
                topic, subject, difficulty = validate_generate_payload(body)
                mindmap = self.ai_provider.generate_mindmap(
                    topic=topic, subject=subject, difficulty=difficulty
                )
                return _json_response(200, {"mindmap": mindmap}, cors)

            # 3. Regenerate Branch
            if method == "POST" and path == "/api/mindmaps/regenerate-branch":
                body = require_json_body(_parse_json_body(event))
                topic = validate_non_empty_string(body.get("topic"), "topic", 160)
                branch_label = validate_non_empty_string(
                    body.get("branchLabel"), "branchLabel", 160
                )
                parent_id = validate_non_empty_string(
                    body.get("parentId"), "parentId", 120
                )
                subject = validate_non_empty_string(
                    body.get("subject", "General"), "subject", 80
                )
                difficulty = str(body.get("difficulty", "Intermediate"))
                branch_color = str(body.get("branchColor", "#06B6D4"))
                result = self.ai_provider.regenerate_branch(
                    topic=topic,
                    branch_label=branch_label,
                    subject=subject,
                    difficulty=difficulty,
                    branch_color=branch_color,
                    parent_id=parent_id,
                )
                return _json_response(200, result, cors)

            # 4. Generate Revision Notes
            if method == "POST" and path == "/api/mindmaps/notes":
                body = require_json_body(_parse_json_body(event))
                title = validate_non_empty_string(
                    body.get("title") or body.get("topic"), "title", 180
                )
                topic = validate_non_empty_string(
                    body.get("topic") or title, "topic", 180
                )
                subject = validate_non_empty_string(
                    body.get("subject", "General"), "subject", 80
                )
                difficulty = str(body.get("difficulty", "Intermediate"))
                nodes = body.get("nodes")
                if not isinstance(nodes, list) or len(nodes) == 0:
                    raise ValidationError("'nodes' must be a non-empty list.")
                notes = self.ai_provider.generate_revision_notes(
                    title=title,
                    topic=topic,
                    subject=subject,
                    difficulty=difficulty,
                    nodes=nodes,
                )
                return _json_response(200, {"notes": notes}, cors)

            # 5. AI Assistant Query
            if method == "POST" and path == "/api/assistant/query":
                params = validate_assistant_payload(_parse_json_body(event))
                res = self.ai_provider.assistant_query(**params)
                return _json_response(200, res, cors)

            # 6. List Mind Maps
            if method == "GET" and path == "/api/mindmaps":
                search = str(query_params.get("search") or "")
                subject = str(query_params.get("subject") or "")
                items = self.repository.list_all(
                    search=search, subject=subject, user_id=user_id
                )
                return _json_response(
                    200, {"mindmaps": items, "count": len(items)}, cors
                )

            # 7. Save Mind Map
            if method == "POST" and path == "/api/mindmaps":
                payload = validate_mindmap_save_payload(_parse_json_body(event))
                saved = self.repository.save(payload, user_id=user_id)
                return _json_response(201, {"mindmap": saved}, cors)

            # 8. Single Mind Map Operations (/api/mindmaps/{id})
            if path.startswith("/api/mindmaps/"):
                map_id = path[len("/api/mindmaps/") :].strip("/")
                if not map_id or "/" in map_id:
                    return _json_response(404, {"error": "Resource not found."}, cors)

                if method == "GET":
                    item = self.repository.get(map_id, user_id=user_id)
                    if item is None:
                        return _json_response(
                            404, {"error": "Mind map not found."}, cors
                        )
                    return _json_response(200, {"mindmap": item}, cors)

                if method in {"PUT", "PATCH"}:
                    body = require_json_body(_parse_json_body(event))
                    if "title" in body:
                        body["title"] = validate_non_empty_string(
                            body["title"], "title", 180
                        )
                    updated = self.repository.update(map_id, body, user_id=user_id)
                    if updated is None:
                        return _json_response(
                            404, {"error": "Mind map not found."}, cors
                        )
                    return _json_response(200, {"mindmap": updated}, cors)

                if method == "DELETE":
                    removed = self.repository.delete(map_id, user_id=user_id)
                    if not removed:
                        return _json_response(
                            404, {"error": "Mind map not found."}, cors
                        )
                    return _json_response(
                        200, {"deleted": True, "id": map_id}, cors
                    )

            return _json_response(404, {"error": "Endpoint not found."}, cors)

        except ValidationError as exc:
            return _json_response(400, {"error": str(exc)}, cors)
        except Exception:
            return _json_response(
                500, {"error": "Unexpected internal server error."}, cors
            )


_default_app: MindMapLambdaApp | None = None


def handler(event: dict[str, Any], context: Any = None) -> dict[str, Any]:
    """AWS Lambda entrypoint configured in SAM template (lambda_handler.handler)."""
    global _default_app
    if _default_app is None:
        _default_app = MindMapLambdaApp()
    return _default_app.handle(event, context)

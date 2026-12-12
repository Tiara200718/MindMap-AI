"""Re-export AWS Lambda handler from backend/lambda_handler.py."""

from typing import Any
from backend.lambda_handler import MindMapLambdaApp, handler as _backend_handler


def handler(event: dict[str, Any], context: Any = None) -> dict[str, Any]:
    """Delegate AWS Lambda events to backend.lambda_handler.handler."""
    return _backend_handler(event, context)


__all__ = ["MindMapLambdaApp", "handler"]

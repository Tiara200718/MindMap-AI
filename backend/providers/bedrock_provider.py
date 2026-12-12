"""Amazon Bedrock AI Provider with environment-based config and Mock AI fallback.

Credentials are never hardcoded: AWS SDK uses IAM roles (Lambda) or local AWS CLI profiles.
When BEDROCK_ENABLED is false (default) or Bedrock is unavailable, MockAIProvider handles requests cleanly.
"""

import json
import logging
import os
import re
import uuid
from datetime import datetime, timezone
from typing import Any

from providers.base import AIProvider
from providers.mock_provider import MockAIProvider, _layout_mindmap

logger = logging.getLogger(__name__)


def _extract_json_object(raw_text: str) -> dict[str, Any]:
    """Parse JSON from Bedrock text output, stripping optional markdown fences."""
    cleaned = raw_text.strip()
    fence_match = re.search(r"```(?:json)?\s*(\{.*\})\s*```", cleaned, re.DOTALL)
    if fence_match:
        cleaned = fence_match.group(1)
    else:
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start != -1 and end != -1 and end > start:
            cleaned = cleaned[start : end + 1]
    parsed = json.loads(cleaned)
    if not isinstance(parsed, dict):
        raise ValueError("Bedrock response JSON must be an object.")
    return parsed


class BedrockAIProvider(AIProvider):
    """Amazon Bedrock Converse API provider with seamless MockAIProvider fallback."""

    provider_name = "bedrock"

    def __init__(
        self,
        region: str | None = None,
        model_id: str | None = None,
        client: Any | None = None,
        enabled: bool | None = None,
    ) -> None:
        self.region = region or os.getenv("AWS_REGION", "us-east-1")
        self.model_id = model_id or os.getenv(
            "BEDROCK_MODEL_ID", "anthropic.claude-3-5-sonnet-20240620-v1:0"
        )
        self.max_tokens = int(os.getenv("BEDROCK_MAX_TOKENS", "2048"))
        self.temperature = float(os.getenv("BEDROCK_TEMPERATURE", "0.4"))
        if enabled is not None:
            self.enabled = enabled
        else:
            self.enabled = os.getenv("BEDROCK_ENABLED", "false").lower() == "true"
        self._client = client
        self._fallback = MockAIProvider()

    def _get_client(self) -> Any:
        if self._client is not None:
            return self._client
        try:
            import boto3  # type: ignore
        except ImportError as exc:
            raise RuntimeError("boto3 is not installed for Bedrock client.") from exc
        self._client = boto3.client("bedrock-runtime", region_name=self.region)
        return self._client

    def _invoke_converse(self, system_prompt: str, user_prompt: str) -> dict[str, Any]:
        """Call Amazon Bedrock Converse API and parse structured JSON output."""
        if not self.enabled and self._client is None:
            raise RuntimeError("BEDROCK_ENABLED is false; using local mock fallback.")

        client = self._get_client()
        response = client.converse(
            modelId=self.model_id,
            system=[{"text": system_prompt}],
            messages=[{"role": "user", "content": [{"text": user_prompt}]}],
            inferenceConfig={
                "maxTokens": self.max_tokens,
                "temperature": self.temperature,
            },
        )
        content_blocks = response.get("output", {}).get("message", {}).get("content", [])
        text_chunks = [block.get("text", "") for block in content_blocks if "text" in block]
        raw_text = "\n".join(text_chunks).strip()
        if not raw_text:
            raise ValueError("Empty response returned by Amazon Bedrock.")
        return _extract_json_object(raw_text)

    def generate_mindmap(
        self, topic: str, subject: str, difficulty: str
    ) -> dict[str, Any]:
        system_prompt = (
            "You are an expert educator. Return ONLY valid JSON with keys: "
            "'summary' (string) and 'branches' (array of 4-5 objects each with "
            "'label', 'summary', and 'children' array of 2-3 objects containing "
            "'label', 'explanation', 'example', 'keyPoint')."
        )
        user_prompt = (
            f"Create a structured educational mind map for topic '{topic}' "
            f"in subject '{subject}' at '{difficulty}' difficulty level."
        )
        try:
            template = self._invoke_converse(system_prompt, user_prompt)
            branches = template.get("branches")
            if not isinstance(branches, list) or len(branches) == 0:
                raise ValueError("Bedrock mindmap output missing 'branches'.")

            nodes, edges = _layout_mindmap(topic, subject, difficulty, template)
            notes = self._fallback.generate_revision_notes(
                topic, topic, subject, difficulty, nodes
            )
            now = datetime.now(timezone.utc).isoformat()
            return {
                "id": str(uuid.uuid4()),
                "title": topic,
                "topic": topic,
                "subject": subject,
                "difficulty": difficulty,
                "summary": template.get("summary", ""),
                "nodes": nodes,
                "edges": edges,
                "notes": notes,
                "provider": self.provider_name,
                "modelId": self.model_id,
                "createdAt": now,
                "updatedAt": now,
            }
        except Exception as exc:
            logger.warning("Bedrock generate_mindmap fallback to mock: %s", exc)
            result = self._fallback.generate_mindmap(topic, subject, difficulty)
            result["fallbackFrom"] = self.provider_name
            return result

    def regenerate_branch(
        self,
        topic: str,
        branch_label: str,
        subject: str,
        difficulty: str,
        branch_color: str,
        parent_id: str,
    ) -> dict[str, Any]:
        system_prompt = (
            "You are an expert educator. Return ONLY valid JSON with key 'children' "
            "(array of 3 objects with 'label', 'explanation', 'example', 'keyPoint')."
        )
        user_prompt = (
            f"Regenerate 3 subtopics for branch '{branch_label}' inside topic '{topic}' "
            f"({subject}, {difficulty} level)."
        )
        try:
            payload = self._invoke_converse(system_prompt, user_prompt)
            children = payload.get("children")
            if not isinstance(children, list) or len(children) == 0:
                raise ValueError("Bedrock regenerate_branch output missing 'children'.")

            color = branch_color or "#06B6D4"
            variant_id = uuid.uuid4().hex[:6]
            new_nodes: list[dict[str, Any]] = []
            new_edges: list[dict[str, Any]] = []
            for idx, child in enumerate(children[:4]):
                cid = f"{parent_id}-bedrock-{variant_id}-{idx + 1}"
                new_nodes.append(
                    {
                        "id": cid,
                        "type": "mindMapNode",
                        "position": {"x": 220 * (idx - 1), "y": 240},
                        "data": {
                            "label": child.get("label", f"Subtopic {idx + 1}"),
                            "level": 2,
                            "color": color,
                            "glow": "rgba(6, 182, 212, 0.35)",
                            "summary": child.get("explanation", ""),
                            "explanation": child.get("explanation", ""),
                            "example": child.get("example", ""),
                            "keyPoint": child.get("keyPoint", ""),
                            "collapsed": False,
                            "parentId": parent_id,
                        },
                    }
                )
                new_edges.append(
                    {
                        "id": f"e-{parent_id}-{cid}",
                        "source": parent_id,
                        "target": cid,
                        "type": "smoothstep",
                        "style": {
                            "stroke": color,
                            "strokeWidth": 1.75,
                            "strokeOpacity": 0.8,
                        },
                        "data": {"color": color},
                    }
                )
            return {
                "parentId": parent_id,
                "nodes": new_nodes,
                "edges": new_edges,
                "provider": self.provider_name,
            }
        except Exception as exc:
            logger.warning("Bedrock regenerate_branch fallback to mock: %s", exc)
            result = self._fallback.regenerate_branch(
                topic, branch_label, subject, difficulty, branch_color, parent_id
            )
            result["fallbackFrom"] = self.provider_name
            return result

    def assistant_query(
        self,
        concept: str,
        mode: str,
        topic: str,
        difficulty: str,
        context: str = "",
    ) -> dict[str, Any]:
        system_prompt = (
            "You are an educational AI tutor. Return ONLY valid JSON with keys: "
            "'title' (string), 'content' (string), and depending on mode either "
            "'highlights' (list of strings), 'examples' (list of {heading, body}), "
            "or 'questions' (list of {question, answer})."
        )
        user_prompt = (
            f"Mode: {mode}. Concept: '{concept}' in topic '{topic}' ({difficulty} level). "
            f"Context: {context}"
        )
        try:
            parsed = self._invoke_converse(system_prompt, user_prompt)
            if "content" not in parsed:
                raise ValueError("Bedrock assistant output missing 'content'.")
            parsed["mode"] = mode
            parsed["concept"] = concept
            parsed["provider"] = self.provider_name
            return parsed
        except Exception as exc:
            logger.warning("Bedrock assistant_query fallback to mock: %s", exc)
            result = self._fallback.assistant_query(
                concept, mode, topic, difficulty, context
            )
            result["fallbackFrom"] = self.provider_name
            return result

    def generate_revision_notes(
        self,
        title: str,
        topic: str,
        subject: str,
        difficulty: str,
        nodes: list[dict[str, Any]],
    ) -> dict[str, Any]:
        return self._fallback.generate_revision_notes(
            title, topic, subject, difficulty, nodes
        )

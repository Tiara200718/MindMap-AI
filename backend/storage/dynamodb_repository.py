"""Amazon DynamoDB repository for AWS serverless deployment.

Supports user-scoped partition keys (userId) + sort keys (id).
Uses boto3 when running in AWS Lambda (or accepts an injected mock Table for local testing).
"""

import os
import uuid
from datetime import datetime, timezone
from decimal import Decimal
from typing import Any

from storage.base import DEFAULT_USER_ID, MindMapRepository


def _to_dynamodb(value: Any) -> Any:
    """Recursively convert floats to Decimal for DynamoDB serialization."""
    if isinstance(value, float):
        return Decimal(str(value))
    if isinstance(value, list):
        return [_to_dynamodb(v) for v in value]
    if isinstance(value, dict):
        return {k: _to_dynamodb(v) for k, v in value.items()}
    return value


def _from_dynamodb(value: Any) -> Any:
    """Recursively convert DynamoDB Decimals back to int/float for JSON responses."""
    if isinstance(value, Decimal):
        return int(value) if value % 1 == 0 else float(value)
    if isinstance(value, list):
        return [_from_dynamodb(v) for v in value]
    if isinstance(value, dict):
        return {k: _from_dynamodb(v) for k, v in value.items()}
    return value


class DynamoDBMindMapRepository(MindMapRepository):
    """Amazon DynamoDB repository implementing user-based MindMap CRUD."""

    def __init__(
        self,
        table_name: str,
        region: str | None = None,
        table: Any | None = None,
    ) -> None:
        self.table_name = table_name
        self.region = region or os.getenv("AWS_REGION", "us-east-1")
        self._table = table

    def _get_table(self) -> Any:
        if self._table is not None:
            return self._table
        try:
            import boto3  # type: ignore
        except ImportError as exc:
            raise RuntimeError(
                "boto3 is required for STORAGE_BACKEND=dynamodb. "
                "Use STORAGE_BACKEND=local locally or package boto3 for AWS Lambda."
            ) from exc

        endpoint_url = os.getenv("DYNAMODB_ENDPOINT_URL") or None
        resource = boto3.resource(
            "dynamodb",
            region_name=self.region,
            endpoint_url=endpoint_url,
        )
        self._table = resource.Table(self.table_name)
        return self._table

    def list_all(
        self,
        search: str = "",
        subject: str = "",
        user_id: str = DEFAULT_USER_ID,
    ) -> list[dict[str, Any]]:
        table = self._get_table()
        resolved_user = user_id or DEFAULT_USER_ID

        # Use boto3 Key condition when available; fall back to ExpressionAttributeValues dict for lightweight mocks
        try:
            from boto3.dynamodb.conditions import Key  # type: ignore

            response = table.query(KeyConditionExpression=Key("userId").eq(resolved_user))
        except ImportError:
            response = table.query(
                KeyConditionExpression="userId = :uid",
                ExpressionAttributeValues={":uid": resolved_user},
            )

        items = [_from_dynamodb(item) for item in response.get("Items", [])]
        q = search.strip().lower()
        subj = subject.strip().lower()

        filtered = []
        for item in items:
            if subj and subj != "all":
                if str(item.get("subject", "")).lower() != subj:
                    continue
            if q:
                haystack = " ".join(
                    [
                        str(item.get("title", "")),
                        str(item.get("topic", "")),
                        str(item.get("subject", "")),
                        str(item.get("summary", "")),
                    ]
                ).lower()
                if q not in haystack:
                    continue
            filtered.append(item)

        filtered.sort(key=lambda m: m.get("updatedAt", ""), reverse=True)
        return filtered

    def get(
        self, map_id: str, user_id: str = DEFAULT_USER_ID
    ) -> dict[str, Any] | None:
        table = self._get_table()
        resolved_user = user_id or DEFAULT_USER_ID
        response = table.get_item(Key={"userId": resolved_user, "id": map_id})
        item = response.get("Item")
        return _from_dynamodb(item) if item else None

    def save(
        self, payload: dict[str, Any], user_id: str = DEFAULT_USER_ID
    ) -> dict[str, Any]:
        table = self._get_table()
        now = datetime.now(timezone.utc).isoformat()
        resolved_user = payload.get("userId") or user_id or DEFAULT_USER_ID
        map_id = payload.get("id") or str(uuid.uuid4())

        existing = self.get(map_id, user_id=resolved_user)
        record = {
            "userId": resolved_user,
            "id": map_id,
            "title": payload["title"],
            "topic": payload["topic"],
            "subject": payload.get("subject", "General"),
            "difficulty": payload.get("difficulty", "Intermediate"),
            "summary": payload.get("summary", ""),
            "nodes": payload["nodes"],
            "edges": payload["edges"],
            "notes": payload.get("notes", {}),
            "provider": payload.get("provider", "mock"),
            "createdAt": (
                existing.get("createdAt", now)
                if existing
                else payload.get("createdAt", now)
            ),
            "updatedAt": now,
        }
        table.put_item(Item=_to_dynamodb(record))
        return record

    def update(
        self,
        map_id: str,
        updates: dict[str, Any],
        user_id: str = DEFAULT_USER_ID,
    ) -> dict[str, Any] | None:
        table = self._get_table()
        resolved_user = user_id or DEFAULT_USER_ID
        existing = self.get(map_id, user_id=resolved_user)
        if existing is None:
            return None

        allowed_fields = {
            "title",
            "topic",
            "subject",
            "difficulty",
            "summary",
            "nodes",
            "edges",
            "notes",
        }
        now = datetime.now(timezone.utc).isoformat()

        expr_parts = ["#updatedAt = :updatedAt"]
        expr_names = {"#updatedAt": "updatedAt"}
        expr_values: dict[str, Any] = {":updatedAt": now}

        updated_record = dict(existing)
        updated_record["updatedAt"] = now

        for idx, key in enumerate(sorted(allowed_fields)):
            if key in updates and updates[key] is not None:
                name_token = f"#f{idx}"
                val_token = f":v{idx}"
                expr_parts.append(f"{name_token} = {val_token}")
                expr_names[name_token] = key
                expr_values[val_token] = _to_dynamodb(updates[key])
                updated_record[key] = updates[key]

        table.update_item(
            Key={"userId": resolved_user, "id": map_id},
            UpdateExpression="SET " + ", ".join(expr_parts),
            ExpressionAttributeNames=expr_names,
            ExpressionAttributeValues=expr_values,
            ReturnValues="ALL_NEW",
        )
        return updated_record

    def delete(self, map_id: str, user_id: str = DEFAULT_USER_ID) -> bool:
        table = self._get_table()
        resolved_user = user_id or DEFAULT_USER_ID
        existing = self.get(map_id, user_id=resolved_user)
        if existing is None:
            return False
        table.delete_item(Key={"userId": resolved_user, "id": map_id})
        return True

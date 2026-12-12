"""Local tests for AWS Lambda handler, DynamoDB repository, and Bedrock provider using mock AWS services."""

import json
import sys
from pathlib import Path
from typing import Any

import pytest

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
BACKEND_DIR = PROJECT_ROOT / "backend"
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from aws.lambda_handler import handler as aws_wrapper_handler  # noqa: E402
from backend.lambda_handler import MindMapLambdaApp  # noqa: E402
from backend.providers.bedrock_provider import BedrockAIProvider  # noqa: E402
from backend.storage.dynamodb_repository import DynamoDBMindMapRepository  # noqa: E402


class FakeDynamoDBTable:
    """In-memory mock mimicking boto3 DynamoDB Table operations for user-keyed items."""

    def __init__(self) -> None:
        self.items: dict[tuple[str, str], dict[str, Any]] = {}

    def put_item(self, Item: dict[str, Any]) -> dict[str, Any]:
        key = (Item["userId"], Item["id"])
        self.items[key] = dict(Item)
        return {"ResponseMetadata": {"HTTPStatusCode": 200}}

    def get_item(self, Key: dict[str, str]) -> dict[str, Any]:
        item = self.items.get((Key["userId"], Key["id"]))
        return {"Item": dict(item)} if item else {}

    def query(self, **kwargs: Any) -> dict[str, Any]:
        # Supports both KeyConditionExpression string mocks and boto3 Key() conditions
        uid = kwargs.get("ExpressionAttributeValues", {}).get(":uid")
        if uid is None:
            cond = kwargs.get("KeyConditionExpression")
            # boto3 ConditionBase stores values inside _values when present
            values = getattr(cond, "_values", None)
            if values and len(values) >= 2:
                uid = values[1]
        matched = [
            dict(v)
            for (item_uid, _), v in self.items.items()
            if uid is None or item_uid == uid
        ]
        return {"Items": matched}

    def update_item(
        self,
        Key: dict[str, str],
        UpdateExpression: str,
        ExpressionAttributeNames: dict[str, str],
        ExpressionAttributeValues: dict[str, Any],
        **_kwargs: Any,
    ) -> dict[str, Any]:
        k = (Key["userId"], Key["id"])
        item = dict(self.items[k])
        # Parse SET assignments like "#updatedAt = :updatedAt, #f0 = :v0"
        expr = UpdateExpression.replace("SET ", "", 1)
        for assignment in expr.split(","):
            lhs, rhs = [part.strip() for part in assignment.split("=", 1)]
            attr_name = ExpressionAttributeNames.get(lhs, lhs)
            if rhs in ExpressionAttributeValues:
                item[attr_name] = ExpressionAttributeValues[rhs]
        self.items[k] = item
        return {"Attributes": item}

    def delete_item(self, Key: dict[str, str]) -> dict[str, Any]:
        self.items.pop((Key["userId"], Key["id"]), None)
        return {"ResponseMetadata": {"HTTPStatusCode": 200}}


class FakeBedrockRuntimeClient:
    """In-memory mock mimicking Amazon Bedrock Runtime `converse()` responses."""

    def __init__(self, should_fail: bool = False) -> None:
        self.should_fail = should_fail
        self.calls: list[dict[str, Any]] = []

    def converse(self, **kwargs: Any) -> dict[str, Any]:
        self.calls.append(kwargs)
        if self.should_fail:
            raise RuntimeError("Simulated Bedrock throttling error")

        system_text = kwargs["system"][0]["text"]
        if "'branches'" in system_text:
            payload = {
                "summary": "Bedrock-generated overview of Cloud Computing.",
                "branches": [
                    {
                        "label": "Compute Models",
                        "summary": "VMs, containers, and serverless functions.",
                        "children": [
                            {
                                "label": "AWS Lambda",
                                "explanation": "Event-driven serverless compute billed per millisecond.",
                                "example": "Running API handlers behind API Gateway.",
                                "keyPoint": "Zero server provisioning required.",
                            },
                            {
                                "label": "Containers on ECS",
                                "explanation": "Orchestrated Docker workloads for long-running services.",
                                "example": "Microservice clusters with Fargate.",
                                "keyPoint": "Balances portability and scaling.",
                            },
                        ],
                    },
                    {
                        "label": "Storage & Data",
                        "summary": "Object storage and managed NoSQL persistence.",
                        "children": [
                            {
                                "label": "Amazon S3",
                                "explanation": "Highly durable object storage for static SPAs and assets.",
                                "example": "Hosting Vite production builds behind CloudFront.",
                                "keyPoint": "Eleven 9s of durability.",
                            }
                        ],
                    },
                ],
            }
        elif "'children'" in system_text:
            payload = {
                "children": [
                    {
                        "label": "Bedrock Branch Child 1",
                        "explanation": "Freshly generated by mock Bedrock.",
                        "example": "Example 1",
                        "keyPoint": "Key point 1",
                    }
                ]
            }
        else:
            payload = {
                "title": "Bedrock Explanation",
                "content": "Concise explanation synthesized via Bedrock Converse.",
                "highlights": ["Point A", "Point B"],
            }

        return {
            "output": {
                "message": {
                    "role": "assistant",
                    "content": [{"text": f"```json\n{json.dumps(payload)}\n```"}],
                }
            }
        }


def _http_v2_event(
    method: str,
    path: str,
    body: dict[str, Any] | None = None,
    query: dict[str, str] | None = None,
    user_id: str = "user-123",
    origin: str = "http://localhost:5173",
) -> dict[str, Any]:
    return {
        "version": "2.0",
        "rawPath": path,
        "headers": {
            "origin": origin,
            "content-type": "application/json",
            "x-user-id": user_id,
        },
        "queryStringParameters": query or {},
        "requestContext": {
            "http": {"method": method, "path": path},
        },
        "body": json.dumps(body) if body is not None else None,
        "isBase64Encoded": False,
    }


def test_dynamodb_repository_crud_and_user_isolation():
    fake_table = FakeDynamoDBTable()
    repo = DynamoDBMindMapRepository(table_name="mindmap-ai-maps-test", table=fake_table)

    saved_a = repo.save(
        {
            "title": "AWS Serverless",
            "topic": "AWS Serverless",
            "subject": "Computer Science",
            "difficulty": "Intermediate",
            "summary": "Lambda + DynamoDB",
            "nodes": [{"id": "root", "data": {"label": "AWS Serverless", "level": 0}}],
            "edges": [],
            "notes": {"sections": []},
        },
        user_id="alice",
    )
    repo.save(
        {
            "title": "Organic Chemistry",
            "topic": "Organic Chemistry",
            "subject": "Chemistry",
            "difficulty": "Beginner",
            "summary": "Carbon bonds",
            "nodes": [{"id": "root", "data": {"label": "Organic Chemistry", "level": 0}}],
            "edges": [],
        },
        user_id="bob",
    )

    # Alice sees only Alice's maps
    alice_maps = repo.list_all(user_id="alice")
    assert len(alice_maps) == 1
    assert alice_maps[0]["title"] == "AWS Serverless"
    assert repo.get(saved_a["id"], user_id="bob") is None

    # Update & Retrieve
    updated = repo.update(saved_a["id"], {"title": "AWS Serverless Updated"}, user_id="alice")
    assert updated is not None
    assert updated["title"] == "AWS Serverless Updated"
    fetched = repo.get(saved_a["id"], user_id="alice")
    assert fetched["title"] == "AWS Serverless Updated"

    # Delete
    assert repo.delete(saved_a["id"], user_id="alice") is True
    assert repo.delete(saved_a["id"], user_id="alice") is False
    assert repo.get(saved_a["id"], user_id="alice") is None


def test_bedrock_provider_converse_and_mock_fallback():
    mock_client = FakeBedrockRuntimeClient(should_fail=False)
    provider = BedrockAIProvider(
        region="us-east-1",
        model_id="anthropic.claude-3-5-sonnet-20240620-v1:0",
        client=mock_client,
        enabled=True,
    )

    generated = provider.generate_mindmap("Cloud Computing", "Computer Science", "Intermediate")
    assert generated["provider"] == "bedrock"
    assert generated["summary"] == "Bedrock-generated overview of Cloud Computing."
    assert len(generated["nodes"]) >= 4
    assert len(mock_client.calls) == 1

    branch = provider.regenerate_branch(
        "Cloud Computing", "Compute Models", "Computer Science", "Intermediate", "#8B5CF6", "branch-1"
    )
    assert branch["provider"] == "bedrock"
    assert branch["nodes"][0]["data"]["label"] == "Bedrock Branch Child 1"

    assist = provider.assistant_query("AWS Lambda", "explain", "Cloud Computing", "Intermediate")
    assert assist["provider"] == "bedrock"
    assert "Bedrock Converse" in assist["content"]

    # Failing Bedrock client must fall back cleanly to MockAIProvider
    failing_provider = BedrockAIProvider(
        client=FakeBedrockRuntimeClient(should_fail=True),
        enabled=True,
    )
    fallback_map = failing_provider.generate_mindmap("Neural Networks", "Computer Science", "Beginner")
    assert fallback_map["provider"] == "mock"
    assert fallback_map["fallbackFrom"] == "bedrock"
    assert len(fallback_map["nodes"]) >= 5


def test_lambda_handler_end_to_end_http_api_v2():
    fake_table = FakeDynamoDBTable()
    repo = DynamoDBMindMapRepository(table_name="mindmap-ai-maps-test", table=fake_table)
    ai = BedrockAIProvider(client=FakeBedrockRuntimeClient(), enabled=True)
    app = MindMapLambdaApp(ai_provider=ai, repository=repo)

    # 1. Health check & CORS
    health_res = app.handle(_http_v2_event("GET", "/api/health"))
    assert health_res["statusCode"] == 200
    assert health_res["headers"]["Access-Control-Allow-Origin"] == "http://localhost:5173"
    assert json.loads(health_res["body"])["status"] == "ok"

    # 2. Validation error on empty topic
    bad_res = app.handle(_http_v2_event("POST", "/api/mindmaps/generate", {"topic": ""}))
    assert bad_res["statusCode"] == 400

    # 3. Generate mind map
    gen_res = app.handle(
        _http_v2_event(
            "POST",
            "/api/mindmaps/generate",
            {"topic": "Cloud Computing", "subject": "Computer Science", "difficulty": "Intermediate"},
        )
    )
    assert gen_res["statusCode"] == 200
    mindmap = json.loads(gen_res["body"])["mindmap"]

    # 4. Save mind map
    save_res = app.handle(_http_v2_event("POST", "/api/mindmaps", mindmap, user_id="student-1"))
    assert save_res["statusCode"] == 201
    saved = json.loads(save_res["body"])["mindmap"]
    map_id = saved["id"]

    # 5. Retrieve list & single item
    list_res = app.handle(_http_v2_event("GET", "/api/mindmaps", query={"search": "Cloud"}, user_id="student-1"))
    assert list_res["statusCode"] == 200
    assert json.loads(list_res["body"])["count"] == 1

    get_res = app.handle(_http_v2_event("GET", f"/api/mindmaps/{map_id}", user_id="student-1"))
    assert get_res["statusCode"] == 200
    assert json.loads(get_res["body"])["mindmap"]["id"] == map_id

    # 6. Update mind map
    upd_res = app.handle(
        _http_v2_event("PUT", f"/api/mindmaps/{map_id}", {"title": "Cloud Architecture Mastery"}, user_id="student-1")
    )
    assert upd_res["statusCode"] == 200
    assert json.loads(upd_res["body"])["mindmap"]["title"] == "Cloud Architecture Mastery"

    # 7. Delete mind map & verify 404 afterward
    del_res = app.handle(_http_v2_event("DELETE", f"/api/mindmaps/{map_id}", user_id="student-1"))
    assert del_res["statusCode"] == 200
    assert json.loads(del_res["body"])["deleted"] is True

    missing_res = app.handle(_http_v2_event("GET", f"/api/mindmaps/{map_id}", user_id="student-1"))
    assert missing_res["statusCode"] == 404

    # 8. Verify aws/lambda_handler.py wrapper delegates cleanly for local smoke check
    options_res = aws_wrapper_handler(_http_v2_event("OPTIONS", "/api/mindmaps"))
    assert options_res["statusCode"] == 204

"""Storage factory."""

from pathlib import Path
from config import Config
from storage.base import MindMapRepository
from storage.dynamodb_repository import DynamoDBMindMapRepository
from storage.json_repository import JsonMindMapRepository


def get_repository(
    backend: str | None = None, data_file: Path | None = None
) -> MindMapRepository:
    """Instantiate configured MindMap repository."""
    target = (backend or Config.STORAGE_BACKEND).lower()
    if target == "dynamodb":
        return DynamoDBMindMapRepository(
            table_name=Config.DYNAMODB_TABLE_NAME, region=Config.AWS_REGION
        )
    return JsonMindMapRepository(data_file or Config.LOCAL_DATA_FILE)

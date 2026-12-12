"""Application configuration loaded from environment variables."""

import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent

load_dotenv(PROJECT_ROOT / ".env")
load_dotenv(BASE_DIR / ".env")


class Config:
    """Central configuration for MindMap AI backend."""

    FLASK_ENV: str = os.getenv("FLASK_ENV", "development")
    PORT: int = int(os.getenv("PORT", "5000"))
    CORS_ORIGINS: list[str] = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173",
        ).split(",")
        if origin.strip()
    ]
    AI_PROVIDER: str = os.getenv("AI_PROVIDER", "mock").lower()
    STORAGE_BACKEND: str = os.getenv("STORAGE_BACKEND", "local").lower()
    LOCAL_DATA_FILE: Path = Path(
        os.getenv("LOCAL_DATA_FILE", str(BASE_DIR / "data" / "mindmaps.json"))
    )
    if not LOCAL_DATA_FILE.is_absolute():
        LOCAL_DATA_FILE = BASE_DIR / LOCAL_DATA_FILE

    # Future AWS settings
    AWS_REGION: str = os.getenv("AWS_REGION", "us-east-1")
    DYNAMODB_TABLE_NAME: str = os.getenv("DYNAMODB_TABLE_NAME", "mindmap-ai-maps")
    BEDROCK_MODEL_ID: str = os.getenv(
        "BEDROCK_MODEL_ID", "anthropic.claude-3-5-sonnet-20240620-v1:0"
    )

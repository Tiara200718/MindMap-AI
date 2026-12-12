"""AI provider factory."""

from config import Config
from providers.base import AIProvider
from providers.bedrock_provider import BedrockAIProvider
from providers.mock_provider import MockAIProvider


def get_ai_provider(provider_name: str | None = None) -> AIProvider:
    """Return configured AI provider instance."""
    name = (provider_name or Config.AI_PROVIDER).lower()
    if name == "bedrock":
        return BedrockAIProvider(
            region=Config.AWS_REGION, model_id=Config.BEDROCK_MODEL_ID
        )
    return MockAIProvider()

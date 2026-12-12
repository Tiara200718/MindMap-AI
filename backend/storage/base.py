"""Abstract repository interface for MindMap persistence."""

from abc import ABC, abstractmethod
from typing import Any

DEFAULT_USER_ID = "default-user"


class MindMapRepository(ABC):
    """Repository abstraction enabling local JSON or Amazon DynamoDB storage."""

    @abstractmethod
    def list_all(
        self,
        search: str = "",
        subject: str = "",
        user_id: str = DEFAULT_USER_ID,
    ) -> list[dict[str, Any]]:
        """List saved mind maps for a user with optional search and subject filtering."""

    @abstractmethod
    def get(
        self, map_id: str, user_id: str = DEFAULT_USER_ID
    ) -> dict[str, Any] | None:
        """Fetch a single saved mind map by ID for a user."""

    @abstractmethod
    def save(
        self, payload: dict[str, Any], user_id: str = DEFAULT_USER_ID
    ) -> dict[str, Any]:
        """Create or upsert a mind map for a user."""

    @abstractmethod
    def update(
        self,
        map_id: str,
        updates: dict[str, Any],
        user_id: str = DEFAULT_USER_ID,
    ) -> dict[str, Any] | None:
        """Update an existing mind map partially or fully for a user."""

    @abstractmethod
    def delete(self, map_id: str, user_id: str = DEFAULT_USER_ID) -> bool:
        """Delete a mind map by ID for a user. Returns True if removed."""

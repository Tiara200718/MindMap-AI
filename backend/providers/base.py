"""Abstract base class for AI providers (Mock, Amazon Bedrock, etc.)."""

from abc import ABC, abstractmethod
from typing import Any


class AIProvider(ABC):
    """Modular interface allowing seamless swap between Mock AI and Amazon Bedrock."""

    provider_name: str = "base"

    @abstractmethod
    def generate_mindmap(
        self, topic: str, subject: str, difficulty: str
    ) -> dict[str, Any]:
        """Generate a complete hierarchical mind map with nodes, edges, and notes."""

    @abstractmethod
    def regenerate_branch(
        self,
        topic: str,
        branch_label: str,
        subject: str,
        difficulty: str,
        branch_color: str,
        parent_id: str,
    ) -> dict[str, Any]:
        """Regenerate subtopics and rich metadata for a specific branch."""

    @abstractmethod
    def assistant_query(
        self,
        concept: str,
        mode: str,
        topic: str,
        difficulty: str,
        context: str = "",
    ) -> dict[str, Any]:
        """Generate learning assistant content: explain, examples, summary, or questions."""

    @abstractmethod
    def generate_revision_notes(
        self,
        title: str,
        topic: str,
        subject: str,
        difficulty: str,
        nodes: list[dict[str, Any]],
    ) -> dict[str, Any]:
        """Generate structured smart revision notes from a mind map."""

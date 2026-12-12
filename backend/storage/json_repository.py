"""Local JSON file repository for zero-dependency development persistence."""

import json
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from storage.base import DEFAULT_USER_ID, MindMapRepository


class JsonMindMapRepository(MindMapRepository):
    """Thread-safe JSON file repository."""

    def __init__(self, file_path: Path) -> None:
        self.file_path = Path(file_path)
        self._lock = threading.Lock()
        self.file_path.parent.mkdir(parents=True, exist_ok=True)
        if not self.file_path.exists():
            self._write_all([])

    def _read_all(self) -> list[dict[str, Any]]:
        if not self.file_path.exists():
            return []
        try:
            raw = self.file_path.read_text(encoding="utf-8")
            data = json.loads(raw) if raw.strip() else []
            return data if isinstance(data, list) else []
        except (json.JSONDecodeError, OSError):
            return []

    def _write_all(self, items: list[dict[str, Any]]) -> None:
        self.file_path.parent.mkdir(parents=True, exist_ok=True)
        self.file_path.write_text(
            json.dumps(items, indent=2, ensure_ascii=False), encoding="utf-8"
        )

    @staticmethod
    def _matches_user(item: dict[str, Any], user_id: str) -> bool:
        item_user = item.get("userId") or DEFAULT_USER_ID
        return item_user == user_id

    def list_all(
        self,
        search: str = "",
        subject: str = "",
        user_id: str = DEFAULT_USER_ID,
    ) -> list[dict[str, Any]]:
        with self._lock:
            items = self._read_all()

        q = search.strip().lower()
        subj = subject.strip().lower()

        filtered = []
        for item in items:
            if not self._matches_user(item, user_id):
                continue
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
        with self._lock:
            items = self._read_all()
        for item in items:
            if item.get("id") == map_id and self._matches_user(item, user_id):
                return item
        return None

    def save(
        self, payload: dict[str, Any], user_id: str = DEFAULT_USER_ID
    ) -> dict[str, Any]:
        now = datetime.now(timezone.utc).isoformat()
        resolved_user = payload.get("userId") or user_id or DEFAULT_USER_ID
        with self._lock:
            items = self._read_all()
            map_id = payload.get("id") or str(uuid.uuid4())
            existing_idx = next(
                (
                    i
                    for i, item in enumerate(items)
                    if item.get("id") == map_id and self._matches_user(item, resolved_user)
                ),
                None,
            )

            record = {
                "id": map_id,
                "userId": resolved_user,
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
                    items[existing_idx].get("createdAt", now)
                    if existing_idx is not None
                    else payload.get("createdAt", now)
                ),
                "updatedAt": now,
            }

            if existing_idx is not None:
                items[existing_idx] = record
            else:
                items.insert(0, record)

            self._write_all(items)
        return record

    def update(
        self,
        map_id: str,
        updates: dict[str, Any],
        user_id: str = DEFAULT_USER_ID,
    ) -> dict[str, Any] | None:
        now = datetime.now(timezone.utc).isoformat()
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
        with self._lock:
            items = self._read_all()
            for idx, item in enumerate(items):
                if item.get("id") == map_id and self._matches_user(item, user_id):
                    updated = dict(item)
                    for key in allowed_fields:
                        if key in updates and updates[key] is not None:
                            updated[key] = updates[key]
                    updated["updatedAt"] = now
                    items[idx] = updated
                    self._write_all(items)
                    return updated
        return None

    def delete(self, map_id: str, user_id: str = DEFAULT_USER_ID) -> bool:
        with self._lock:
            items = self._read_all()
            remaining = [
                item
                for item in items
                if not (item.get("id") == map_id and self._matches_user(item, user_id))
            ]
            if len(remaining) == len(items):
                return False
            self._write_all(remaining)
            return True

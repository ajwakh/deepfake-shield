"""Where uploaded originals live while a scan runs. They are deleted afterwards."""
from functools import lru_cache
from pathlib import Path

from app.config import get_settings


class LocalStorage:
    """Files in a private folder on the server's disk."""

    def __init__(self, base_dir: str) -> None:
        self.base = Path(base_dir).resolve()
        self.base.mkdir(parents=True, exist_ok=True)

    def path(self, key: str) -> Path:
        target = (self.base / key).resolve()
        if target.parent != self.base:  # keys are generated names, never paths
            raise ValueError("Invalid storage key.")
        return target

    def save(self, key: str, data: bytes) -> None:
        self.path(key).write_bytes(data)

    def delete(self, key: str) -> None:
        self.path(key).unlink(missing_ok=True)


@lru_cache
def get_storage() -> LocalStorage:
    settings = get_settings()
    if settings.storage_backend == "local":
        return LocalStorage(settings.storage_dir)
    raise RuntimeError(
        "Only STORAGE_BACKEND=local is available for now. "
        "Supabase Storage is added when the API is deployed."
    )

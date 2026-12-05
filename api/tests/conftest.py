"""Test setup: a throwaway SQLite database and storage folder, set up BEFORE the app is imported."""
import os
import secrets
import tempfile
from pathlib import Path

_TMP = tempfile.mkdtemp(prefix="dfshield-tests-")
os.environ["DATABASE_URL"] = f"sqlite:///{Path(_TMP) / 'test.db'}"
os.environ["JWT_SECRET"] = secrets.token_urlsafe(48)
os.environ["STORAGE_DIR"] = str(Path(_TMP) / "storage")

import cv2  # noqa: E402
import numpy as np  # noqa: E402
import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.db import SessionLocal  # noqa: E402
from app.main import app  # noqa: E402
from app.models import ModelVersion, User  # noqa: E402
from app.routers.auth import reset_login_failures  # noqa: E402
from app.security import hash_password  # noqa: E402

PASSWORD = "a-long-test-password"
_counter = {"n": 0}


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as test_client:  # runs the startup (creates the tables)
        yield test_client


@pytest.fixture(autouse=True)
def _clean_login_failures():
    reset_login_failures()


def _next_email(prefix: str) -> str:
    _counter["n"] += 1
    return f"{prefix}{_counter['n']}@example.test"


@pytest.fixture
def make_user(client):
    """Register a normal user through the API and return (headers, email, id)."""

    def _make():
        email = _next_email("user")
        created = client.post(
            "/api/auth/register", json={"name": "Test User", "email": email, "password": PASSWORD}
        )
        assert created.status_code == 201, created.text
        login = client.post("/api/auth/login", json={"email": email, "password": PASSWORD})
        token = login.json()["access_token"]
        return {"Authorization": f"Bearer {token}"}, email, created.json()["id"]

    return _make


@pytest.fixture
def make_admin(client):
    """Insert an admin straight into the database and sign in through the API."""

    def _make():
        email = _next_email("admin")
        with SessionLocal() as db:
            db.add(User(name="Test Admin", email=email, password_hash=hash_password(PASSWORD), role="admin"))
            db.commit()
        login = client.post("/api/auth/login", json={"email": email, "password": PASSWORD})
        token = login.json()["access_token"]
        return {"Authorization": f"Bearer {token}"}, email

    return _make


@pytest.fixture
def storage_files():
    from app.storage import get_storage

    def _list():
        return sorted(p.name for p in get_storage().base.iterdir())

    return _list


@pytest.fixture
def jpeg_bytes():
    ok, buffer = cv2.imencode(".jpg", np.full((120, 160, 3), 128, dtype=np.uint8))
    assert ok
    return buffer.tobytes()


@pytest.fixture
def make_video(tmp_path):
    """Write a tiny MP4 and return its bytes."""

    def _make(frames: int, fps: int) -> bytes:
        path = tmp_path / f"clip-{frames}-{fps}.mp4"
        writer = cv2.VideoWriter(str(path), cv2.VideoWriter_fourcc(*"mp4v"), fps, (64, 64))
        for i in range(frames):
            writer.write(np.full((64, 64, 3), (i * 5) % 255, dtype=np.uint8))
        writer.release()
        return path.read_bytes()

    return _make


@pytest.fixture
def active_model():
    with SessionLocal() as db:
        model = db.query(ModelVersion).filter_by(version="effnet-b0-test").first()
        if model is None:
            db.query(ModelVersion).update({ModelVersion.is_active: False})
            model = ModelVersion(version="effnet-b0-test", architecture="test", is_active=True)
            db.add(model)
            db.commit()

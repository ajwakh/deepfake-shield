"""Security checks that back the claims in docs/security.md."""
import jwt
import pytest
from pydantic import ValidationError
from sqlalchemy import select

from app.config import Settings
from app.db import SessionLocal
from app.models import User
from app.storage import LocalStorage


def test_passwords_are_stored_as_argon2_hashes(client, make_user):
    _headers, email, _id = make_user()
    with SessionLocal() as db:
        stored = db.scalar(select(User.password_hash).where(User.email == email))
    assert stored.startswith("$argon2")
    assert "a-long-test-password" not in stored


def test_token_signed_with_another_secret_is_401(client, make_user):
    _headers, _email, user_id = make_user()
    forged = jwt.encode({"sub": str(user_id)}, "x" * 48, algorithm="HS256")
    response = client.get("/api/auth/me", headers={"Authorization": f"Bearer {forged}"})
    assert response.status_code == 401


def test_unsigned_alg_none_token_is_401(client, make_user):
    _headers, _email, user_id = make_user()
    unsigned = jwt.encode({"sub": str(user_id)}, key=None, algorithm="none")
    response = client.get("/api/auth/me", headers={"Authorization": f"Bearer {unsigned}"})
    assert response.status_code == 401


def test_disabled_account_token_stops_working(client, make_admin, make_user):
    admin_headers, _ = make_admin()
    user_headers, _email, user_id = make_user()
    assert client.get("/api/auth/me", headers=user_headers).status_code == 200

    disabled = client.patch(f"/api/admin/users/{user_id}", json={"is_active": False}, headers=admin_headers)
    assert disabled.status_code == 200
    assert client.get("/api/auth/me", headers=user_headers).status_code == 401


def test_api_responses_never_include_password_hashes_or_storage_keys(client, make_admin, make_user, jpeg_bytes):
    admin_headers, _ = make_admin()
    user_headers, _email, _id = make_user()
    client.post("/api/scans", files={"file": ("a.jpg", jpeg_bytes, "image/jpeg")}, headers=user_headers)

    bodies = [
        client.get("/api/auth/me", headers=user_headers).text,
        client.get("/api/scans", headers=user_headers).text,
        client.get("/api/admin/users", headers=admin_headers).text,
    ]
    for body in bodies:
        assert "password" not in body
        assert "$argon2" not in body
        assert "storage_key" not in body


def test_storage_refuses_keys_that_escape_its_folder(tmp_path):
    storage = LocalStorage(str(tmp_path / "store"))
    for key in ["../secret.txt", "../../etc/passwd", "sub/dir.jpg"]:
        with pytest.raises(ValueError):
            storage.path(key)


@pytest.mark.parametrize("secret", ["too-short", "paste-a-random-64-character-value-here-xxxxxxxx"])
def test_weak_or_placeholder_jwt_secret_is_refused(secret):
    with pytest.raises(ValidationError):
        Settings(database_url="sqlite://", jwt_secret=secret)


def test_cors_preflight_from_an_unknown_site_is_not_allowed(client):
    response = client.options(
        "/api/auth/login",
        headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "POST"},
    )
    assert response.headers.get("access-control-allow-origin") is None

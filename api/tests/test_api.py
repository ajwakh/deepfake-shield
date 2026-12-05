"""API tests: accounts, uploads, background scans, privacy and admin."""
import numpy as np
import pytest
from datetime import timedelta
from sqlalchemy import select

from app.config import get_settings
from app.db import SessionLocal
from app.models import Scan, utcnow
from tests.conftest import PASSWORD


def upload(client, headers, data: bytes, name="photo.jpg", content_type="image/jpeg"):
    return client.post("/api/scans", headers=headers, files={"file": (name, data, content_type)})


def db_scan(public_id: str) -> Scan:
    with SessionLocal() as db:
        return db.scalar(select(Scan).where(Scan.public_id == public_id))


# ---------------- health, accounts ----------------

def test_health(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_register_login_me(client):
    created = client.post(
        "/api/auth/register",
        json={"name": "Sara Ahmed", "email": "Sara@Example.TEST", "password": PASSWORD},
    )
    assert created.status_code == 201
    user = created.json()
    assert user["email"] == "sara@example.test"  # stored in lower case
    assert user["role"] == "user" and user["is_active"] is True
    assert "password" not in user and "password_hash" not in user
    assert user["created_at"].endswith("Z")

    login = client.post("/api/auth/login", json={"email": "sara@example.test", "password": PASSWORD})
    assert login.status_code == 200
    body = login.json()
    assert body["token_type"] == "bearer" and body["expires_in"] == 3600

    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {body['access_token']}"})
    assert me.status_code == 200 and me.json()["email"] == "sara@example.test"


def test_register_duplicate_is_409(client):
    payload = {"name": "Dup", "email": "dup@example.test", "password": PASSWORD}
    assert client.post("/api/auth/register", json=payload).status_code == 201
    assert client.post("/api/auth/register", json=payload).status_code == 409


def test_register_short_password_is_422_and_does_not_echo_it(client):
    response = client.post(
        "/api/auth/register",
        json={"name": "Short", "email": "short@example.test", "password": "tooshort1"},
    )
    assert response.status_code == 422
    errors = response.json()["detail"]
    assert errors[0]["loc"] == ["body", "password"]
    assert set(errors[0]) == {"loc", "msg", "type"}  # no "input": the password is not sent back
    assert "tooshort1" not in response.text


def test_login_failures_use_one_message(client, make_user):
    _, email, _ = make_user()
    wrong_password = client.post("/api/auth/login", json={"email": email, "password": "wrong-password-1"})
    unknown_email = client.post("/api/auth/login", json={"email": "nobody@example.test", "password": "wrong-password-1"})
    assert wrong_password.status_code == unknown_email.status_code == 401
    assert wrong_password.json() == unknown_email.json()


def test_login_is_limited_after_five_failures(client, make_user):
    _, email, _ = make_user()
    for _ in range(5):
        assert client.post("/api/auth/login", json={"email": email, "password": "wrong-password-1"}).status_code == 401
    assert client.post("/api/auth/login", json={"email": email, "password": PASSWORD}).status_code == 429


def test_protected_routes_need_a_valid_token(client):
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/scans").status_code == 401
    assert client.get("/api/auth/me", headers={"Authorization": "Bearer not-a-token"}).status_code == 401


def test_expired_token_is_401(client, make_user, monkeypatch):
    monkeypatch.setattr(get_settings(), "token_minutes", -1)
    _, email, _ = make_user()
    login = client.post("/api/auth/login", json={"email": email, "password": PASSWORD}).json()
    response = client.get("/api/auth/me", headers={"Authorization": f"Bearer {login['access_token']}"})
    assert response.status_code == 401


# ---------------- uploads and background scans ----------------

def test_image_scan_completes_and_original_is_deleted(client, make_user, jpeg_bytes, storage_files):
    headers, _, _ = make_user()
    accepted = upload(client, headers, jpeg_bytes)
    assert accepted.status_code == 202
    scan = accepted.json()
    assert scan["status"] == "queued" and scan["label"] is None and scan["score"] is None
    assert len(scan["id"]) == 36  # a random UUID, not a database number

    done = client.get(f"/api/scans/{scan['id']}", headers=headers).json()
    assert done["status"] == "completed"
    # A flat grey picture has no face, so the scan completes as uncertain.
    assert done["label"] == "uncertain" and done["faces_found"] == 0
    assert "No clear face" in done["explanation"]
    assert done["frames_analysed"] == 1 and len(done["frames"]) == 1
    assert done["frames"][0]["face_found"] is False

    row = db_scan(scan["id"])
    assert row.storage_key is None and row.file_deleted_at is not None
    assert storage_files() == []  # the original is gone


def test_scan_with_a_face_gets_a_score_and_label(client, make_user, jpeg_bytes, monkeypatch, active_model):
    monkeypatch.setattr(
        "app.detection.pipeline.crop_largest_face", lambda frame: np.full((224, 224, 3), 90, dtype=np.uint8)
    )
    headers, _, _ = make_user()
    scan_id = upload(client, headers, jpeg_bytes).json()["id"]
    done = client.get(f"/api/scans/{scan_id}", headers=headers).json()

    assert done["status"] == "completed" and done["faces_found"] == 1
    assert 0 <= done["score"] <= 1
    assert done["label"] in {"real", "uncertain", "likely_fake"}
    assert "A face was found in 1 of 1 frame" in done["explanation"]
    assert done["model_version"] == "effnet-b0-test"
    assert done["completed_at"].endswith("Z")


def test_failed_scan_is_marked_failed_and_original_is_still_deleted(
    client, make_user, jpeg_bytes, monkeypatch, storage_files
):
    def boom(*args, **kwargs):
        raise RuntimeError("the model crashed")

    monkeypatch.setattr("app.jobs.analyse", boom)
    headers, _, _ = make_user()
    scan_id = upload(client, headers, jpeg_bytes).json()["id"]
    done = client.get(f"/api/scans/{scan_id}", headers=headers).json()

    assert done["status"] == "failed"
    assert done["error"] == "The file could not be analysed."
    assert "crashed" not in done["error"]
    assert db_scan(scan_id).file_deleted_at is not None
    assert storage_files() == []


def test_video_scan_samples_16_frames(client, make_user, make_video, storage_files):
    headers, _, _ = make_user()
    accepted = upload(client, headers, make_video(frames=40, fps=10), "clip.mp4", "video/mp4")
    assert accepted.status_code == 202
    done = client.get(f"/api/scans/{accepted.json()['id']}", headers=headers).json()
    assert done["status"] == "completed" and done["media_type"] == "video"
    assert done["frames_analysed"] == 16 and len(done["frames"]) == 16
    assert [f["index"] for f in done["frames"]] == list(range(16))
    assert storage_files() == []


def test_video_over_30_seconds_is_422(client, make_user, make_video, storage_files):
    headers, _, _ = make_user()
    response = upload(client, headers, make_video(frames=35, fps=1), "long.mp4", "video/mp4")
    assert response.status_code == 422
    assert "30 seconds" in response.json()["detail"]
    assert storage_files() == []


def test_rejects_wrong_type_too_large_and_unreadable_files(client, make_user, storage_files):
    headers, _, _ = make_user()

    assert upload(client, headers, b"hello", "notes.txt", "text/plain").status_code == 415
    assert upload(client, headers, b"x" * (10 * 1024 * 1024 + 1), "big.jpg", "image/jpeg").status_code == 413
    # Looks like a JPEG by its label, but the content is not an image.
    assert upload(client, headers, b"this is not an image", "fake.jpg", "image/jpeg").status_code == 422
    assert upload(client, headers, b"this is not a video", "fake.mp4", "video/mp4").status_code == 422
    assert storage_files() == []


def test_stored_name_is_generated_and_original_name_is_safe(client, make_user, jpeg_bytes):
    headers, _, _ = make_user()
    scan = upload(client, headers, jpeg_bytes, "../../etc/passwd.jpg").json()
    assert scan["original_name"] == "passwd.jpg"


def test_scans_per_hour_limit_is_429(client, make_user, jpeg_bytes, monkeypatch):
    monkeypatch.setattr(get_settings(), "scans_per_hour", 2)
    headers, _, _ = make_user()
    assert upload(client, headers, jpeg_bytes).status_code == 202
    assert upload(client, headers, jpeg_bytes).status_code == 202
    assert upload(client, headers, jpeg_bytes).status_code == 429


# ---------------- ownership ----------------

def test_someone_elses_scan_is_404(client, make_user, jpeg_bytes):
    owner, _, _ = make_user()
    other, _, _ = make_user()
    scan_id = upload(client, owner, jpeg_bytes).json()["id"]

    assert client.get(f"/api/scans/{scan_id}", headers=other).status_code == 404
    assert client.delete(f"/api/scans/{scan_id}", headers=other).status_code == 404
    assert client.get(f"/api/scans/{scan_id}/report", headers=other).status_code == 404
    assert client.get(f"/api/scans/{scan_id}", headers=owner).status_code == 200


def test_list_shows_only_own_scans_newest_first_with_paging_and_filter(client, make_user, jpeg_bytes):
    mine, _, _ = make_user()
    other, _, _ = make_user()
    upload(client, other, jpeg_bytes)
    first = upload(client, mine, jpeg_bytes, "first.jpg").json()["id"]
    second = upload(client, mine, jpeg_bytes, "second.jpg").json()["id"]

    page = client.get("/api/scans?page=1&page_size=10", headers=mine).json()
    assert page["total"] == 2 and page["page"] == 1 and page["page_size"] == 10
    assert [s["id"] for s in page["items"]] == [second, first]
    assert "frames" not in page["items"][0]

    assert client.get("/api/scans?page=2&page_size=1", headers=mine).json()["items"][0]["id"] == first
    assert client.get("/api/scans?label=uncertain", headers=mine).json()["total"] == 2
    assert client.get("/api/scans?label=likely_fake", headers=mine).json()["total"] == 0
    assert client.get("/api/scans?label=nonsense", headers=mine).status_code == 422


def test_delete_scan(client, make_user, jpeg_bytes):
    headers, _, _ = make_user()
    scan_id = upload(client, headers, jpeg_bytes).json()["id"]
    assert client.delete(f"/api/scans/{scan_id}", headers=headers).status_code == 204
    assert client.get(f"/api/scans/{scan_id}", headers=headers).status_code == 404


def test_report_route_exists(client, make_user, jpeg_bytes):
    headers, _, _ = make_user()
    scan_id = upload(client, headers, jpeg_bytes).json()["id"]
    assert client.get(f"/api/scans/{scan_id}/report", headers=headers).status_code == 501  # built in Week 5


# ---------------- privacy sweep ----------------

def test_sweep_deletes_originals_older_than_retention(client, make_user, jpeg_bytes, storage_files):
    from app.cleanup import sweep_expired_files
    from app.storage import get_storage

    headers, _, user_id = make_user()
    get_storage().save("stuck-original.jpg", jpeg_bytes)
    with SessionLocal() as db:
        db.add(
            Scan(
                public_id="11111111-1111-4111-8111-111111111111", user_id=user_id, media_type="image",
                original_name="stuck.jpg", mime_type="image/jpeg", size_bytes=1,
                storage_key="stuck-original.jpg", status="queued",
                created_at=utcnow() - timedelta(minutes=get_settings().upload_retention_minutes + 5),
            )
        )
        db.commit()

    assert sweep_expired_files() == 1
    row = db_scan("11111111-1111-4111-8111-111111111111")
    assert row.storage_key is None and row.file_deleted_at is not None
    assert row.status == "failed"
    assert "stuck-original.jpg" not in storage_files()


# ---------------- admin ----------------

ADMIN_ROUTES = [
    ("get", "/api/admin/stats"),
    ("get", "/api/admin/users"),
    ("get", "/api/admin/logs"),
    ("get", "/api/admin/model-versions"),
]


@pytest.mark.parametrize("method,path", ADMIN_ROUTES)
def test_admin_routes_answer_401_without_token_and_403_for_users(client, make_user, method, path):
    assert getattr(client, method)(path).status_code == 401
    headers, _, _ = make_user()
    assert getattr(client, method)(path, headers=headers).status_code == 403


def test_admin_stats_users_logs_and_models(client, make_admin, make_user, jpeg_bytes):
    admin, _ = make_admin()
    headers, email, user_id = make_user()
    upload(client, headers, jpeg_bytes)

    stats = client.get("/api/admin/stats?days=30", headers=admin).json()
    assert set(stats) == {"totals", "by_day", "by_label"}
    assert stats["totals"]["scans"] >= 1 and stats["totals"]["users"] >= 2
    assert set(stats["by_label"]) == {"real", "uncertain", "likely_fake"}
    assert stats["by_day"] and set(stats["by_day"][0]) == {"day", "scans"}

    users = client.get(f"/api/admin/users?query={email.split('@')[0]}", headers=admin).json()
    assert users["total"] == 1
    assert users["items"][0]["scan_count"] == 1 and "last_login_at" in users["items"][0]

    patched = client.patch(f"/api/admin/users/{user_id}", json={"is_active": False}, headers=admin)
    assert patched.status_code == 200 and patched.json()["is_active"] is False
    assert client.get("/api/auth/me", headers=headers).status_code == 401  # disabled accounts are signed out

    logs = client.get("/api/admin/logs", headers=admin).json()
    assert any(item["action"] == "user.disabled" for item in logs["items"])
    assert set(logs["items"][0]) == {"id", "actor", "action", "target", "created_at"}

    models = client.get("/api/admin/model-versions", headers=admin).json()
    assert isinstance(models, list) and "threshold_fake" in models[0]


def test_admin_cannot_disable_or_demote_self_and_unknown_user_is_404(client, make_admin):
    admin, email = make_admin()
    me = client.get("/api/auth/me", headers=admin).json()
    assert client.patch(f"/api/admin/users/{me['id']}", json={"is_active": False}, headers=admin).status_code == 409
    assert client.patch(f"/api/admin/users/{me['id']}", json={"role": "user"}, headers=admin).status_code == 409
    assert client.patch("/api/admin/users/999999", json={"is_active": False}, headers=admin).status_code == 404
    assert client.patch(f"/api/admin/users/{me['id']}", json={}, headers=admin).status_code == 422


def test_activate_model_version_keeps_exactly_one_active(client, make_admin):
    from app.models import ModelVersion

    admin, _ = make_admin()
    with SessionLocal() as db:
        extra = ModelVersion(version="effnet-b0-extra", architecture="test")
        db.add(extra)
        db.commit()
        extra_id = extra.id

    activated = client.post(f"/api/admin/model-versions/{extra_id}/activate", headers=admin)
    assert activated.status_code == 200 and activated.json()["is_active"] is True
    models = client.get("/api/admin/model-versions", headers=admin).json()
    assert [m["version"] for m in models if m["is_active"]] == ["effnet-b0-extra"]
    assert client.post("/api/admin/model-versions/999999/activate", headers=admin).status_code == 404


def test_cors_allows_only_the_web_origin(client):
    allowed = client.options(
        "/api/health",
        headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "GET"},
    )
    assert allowed.headers.get("access-control-allow-origin") == "http://localhost:5173"
    blocked = client.options(
        "/api/health",
        headers={"Origin": "http://evil.example", "Access-Control-Request-Method": "GET"},
    )
    assert "access-control-allow-origin" not in blocked.headers

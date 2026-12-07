"""PDF reports: only for the owner, only for completed scans."""
from io import BytesIO

import pytest
from sqlalchemy import func, select

from app.db import SessionLocal
from app.models import Report, Scan
from tests.test_api import upload


def make_completed_scan(client, headers, jpeg_bytes, name="holiday <b>&.jpg"):
    scan_id = upload(client, headers, jpeg_bytes, name).json()["id"]
    assert client.get(f"/api/scans/{scan_id}", headers=headers).json()["status"] == "completed"
    return scan_id


def test_report_is_a_pdf_attachment_and_is_recorded(client, make_user, jpeg_bytes):
    headers, _, _ = make_user()
    scan_id = make_completed_scan(client, headers, jpeg_bytes)

    response = client.get(f"/api/scans/{scan_id}/report", headers=headers)
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"
    assert response.headers["content-disposition"].startswith("attachment;")
    assert scan_id in response.headers["content-disposition"]
    assert response.content.startswith(b"%PDF")

    with SessionLocal() as db:
        scan = db.scalar(select(Scan).where(Scan.public_id == scan_id))
        count = db.scalar(select(func.count()).select_from(Report).where(Report.scan_id == scan.id))
    assert count == 1  # one row per download


def test_report_text_has_the_result_and_the_estimate_sentence(client, make_user, jpeg_bytes):
    pypdf = pytest.importorskip("pypdf")
    headers, _, _ = make_user()
    scan_id = make_completed_scan(client, headers, jpeg_bytes)

    pdf = client.get(f"/api/scans/{scan_id}/report", headers=headers).content
    text = " ".join(page.extract_text() for page in pypdf.PdfReader(BytesIO(pdf)).pages)

    assert "estimate, not proof" in text
    assert "Uncertain" in text  # a flat picture has no face, so the scan is uncertain
    assert "No clear face" in text  # the explanation
    assert "holiday <b>&.jpg" in text  # the file name is shown as typed, not read as markup


def test_video_report_has_a_frame_table(client, make_user, make_video):
    pypdf = pytest.importorskip("pypdf")
    headers, _, _ = make_user()
    scan_id = upload(client, headers, make_video(frames=40, fps=10), "clip.mp4", "video/mp4").json()["id"]
    pdf = client.get(f"/api/scans/{scan_id}/report", headers=headers).content
    text = " ".join(page.extract_text() for page in pypdf.PdfReader(BytesIO(pdf)).pages)
    assert "Score per frame" in text and "Face found" in text


def test_report_needs_a_completed_scan(client, make_user):
    headers, _, user_id = make_user()
    with SessionLocal() as db:
        db.add(Scan(public_id="22222222-2222-4222-8222-222222222222", user_id=user_id, media_type="image",
                    original_name="waiting.jpg", mime_type="image/jpeg", size_bytes=1, status="queued"))
        db.commit()
    response = client.get("/api/scans/22222222-2222-4222-8222-222222222222/report", headers=headers)
    assert response.status_code == 409


def test_report_of_someone_elses_scan_is_404_and_needs_a_token(client, make_user, jpeg_bytes):
    owner, _, _ = make_user()
    other, _, _ = make_user()
    scan_id = make_completed_scan(client, owner, jpeg_bytes)
    assert client.get(f"/api/scans/{scan_id}/report", headers=other).status_code == 404
    assert client.get(f"/api/scans/{scan_id}/report").status_code == 401

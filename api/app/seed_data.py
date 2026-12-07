"""Demo data shared by app/seed.py (quick local start) and scripts/export_seed_sql.py (MySQL).

Demo password for both accounts: demo-pass-1234  (invented, for local use only).
"""
import math
from datetime import datetime

from app.detection.explain import build_explanation
from app.detection.pipeline import label_for

DEMO_PASSWORD = "demo-pass-1234"

USERS = [
    {"id": 1, "name": "Demo User", "email": "user@example.test", "role": "user"},
    {"id": 2, "name": "Demo Admin", "email": "admin@example.test", "role": "admin"},
]

MODEL_VERSION = {
    "id": 1,
    "version": "effnet-b0-v1",
    "architecture": "EfficientNet-B0",
    "threshold_real": 0.35,
    "threshold_fake": 0.65,
    "metric_accuracy": None,
    "metric_precision": None,
    "metric_recall": None,
    "metric_f1": None,
    "metric_auc": None,
    "is_active": True,
    "released_at": datetime(2026, 11, 1, 9, 0, 0),
    "notes": "Demo row. After training, run: python -m scripts.register_model (it fills in the measured metrics).",
}

# (public id, file name, media type, typical frame score, no-face frame index or None, created at)
_SCANS = [
    ("6d1f0a52-8f3b-4c1e-9d41-0a7b2c3d4e01", "holiday.jpg", "image", 0.12, None, datetime(2026, 11, 3, 10, 15, 0)),
    ("6d1f0a52-8f3b-4c1e-9d41-0a7b2c3d4e02", "interview.mp4", "video", 0.82, 7, datetime(2026, 11, 5, 14, 2, 0)),
    ("6d1f0a52-8f3b-4c1e-9d41-0a7b2c3d4e03", "profile.png", "image", 0.50, None, datetime(2026, 11, 8, 9, 40, 0)),
    ("6d1f0a52-8f3b-4c1e-9d41-0a7b2c3d4e04", "family-clip.webm", "video", 0.20, None, datetime(2026, 11, 10, 18, 30, 0)),
    ("6d1f0a52-8f3b-4c1e-9d41-0a7b2c3d4e05", "news-segment.mp4", "video", 0.71, 3, datetime(2026, 11, 12, 11, 5, 0)),
    ("6d1f0a52-8f3b-4c1e-9d41-0a7b2c3d4e06", "selfie.jpg", "image", 0.93, None, datetime(2026, 11, 14, 16, 45, 0)),
]

_WOBBLE = [-0.06, 0.0, 0.05, -0.03, 0.04, -0.02, 0.06, -0.05]


def _clamp(value: float) -> float:
    return round(min(0.99, max(0.01, value)), 4)


def build_scans() -> list[dict]:
    """Completed scans for the demo user, with frame scores."""
    threshold_real = MODEL_VERSION["threshold_real"]
    threshold_fake = MODEL_VERSION["threshold_fake"]
    scans = []

    for public_id, name, media_type, typical, no_face_at, created in _SCANS:
        count = 16 if media_type == "video" else 1
        frames = []
        for index in range(count):
            face_found = index != no_face_at
            score = _clamp(typical + _WOBBLE[index % len(_WOBBLE)]) if face_found else None
            frames.append(
                {
                    "frame_index": index,
                    "time_ms": index * 1000 if media_type == "video" else 0,
                    "face_found": face_found,
                    "score": score,
                }
            )

        scores = sorted((f["score"] for f in frames if f["score"] is not None), reverse=True)
        top_half = scores[: math.ceil(len(scores) / 2)]
        score = round(sum(top_half) / len(top_half), 4)
        above = sum(1 for s in scores if s >= threshold_fake)

        scans.append(
            {
                "public_id": public_id,
                "user_id": 1,
                "model_version_id": 1,
                "media_type": media_type,
                "original_name": name,
                "mime_type": "image/jpeg" if media_type == "image" else "video/mp4",
                "size_bytes": 480_000 if media_type == "image" else 8_400_000,
                "status": "completed",
                "label": label_for(score, threshold_real, threshold_fake),
                "score": score,
                "explanation": build_explanation(count, len(scores), above, scores[0], threshold_fake),
                "frames_analysed": count,
                "faces_found": len(scores),
                "created_at": created,
                "completed_at": created.replace(second=created.second + 30 if created.second < 29 else 0),
                "frames": frames,
            }
        )
    return scans

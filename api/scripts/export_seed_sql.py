"""Write database/seed.sql (demo users, one model version, six scans with frames).

Run from the api folder:  python -m scripts.export_seed_sql
The password hashes are made fresh each time from the demo password in app/seed_data.py.
"""
from datetime import datetime
from pathlib import Path

from app.security import hash_password
from app.seed_data import DEMO_PASSWORD, MODEL_VERSION, USERS, build_scans

OUTPUT = Path(__file__).resolve().parents[2] / "database" / "seed.sql"


def q(value) -> str:
    """A SQL literal."""
    if value is None:
        return "NULL"
    if isinstance(value, bool):
        return "TRUE" if value else "FALSE"
    if isinstance(value, (int, float)):
        return repr(value)
    if isinstance(value, datetime):
        return f"'{value:%Y-%m-%d %H:%M:%S}'"
    return "'" + str(value).replace("\\", "\\\\").replace("'", "''") + "'"


def insert(table: str, columns: list[str], rows: list[list]) -> str:
    values = ",\n".join("  (" + ", ".join(q(v) for v in row) + ")" for row in rows)
    return f"INSERT INTO {table} ({', '.join(columns)}) VALUES\n{values};\n"


def build_seed() -> str:
    password_hash = hash_password(DEMO_PASSWORD)
    created = datetime(2026, 11, 1, 9, 0, 0)
    out = [
        "-- DeepFake Shield demo data. Load after schema.sql.",
        f"-- Both accounts use the demo password: {DEMO_PASSWORD}",
        "-- Invented data only: no real person, no real password.",
        "",
        "SET NAMES utf8mb4;",
        "",
        insert(
            "users",
            ["id", "name", "email", "password_hash", "role", "is_active", "created_at"],
            [[u["id"], u["name"], u["email"], password_hash, u["role"], True, created] for u in USERS],
        ),
    ]

    m = MODEL_VERSION
    model_cols = [
        "id", "version", "architecture", "threshold_real", "threshold_fake",
        "metric_accuracy", "metric_precision", "metric_recall", "metric_f1", "metric_auc",
        "is_active", "released_at", "notes",
    ]
    out.append(insert("model_versions", model_cols, [[m[c] for c in model_cols]]))

    scans = build_scans()
    scan_cols = [
        "id", "public_id", "user_id", "model_version_id", "media_type", "original_name",
        "mime_type", "size_bytes", "storage_key", "status", "label", "score", "explanation",
        "frames_analysed", "faces_found", "created_at", "completed_at", "file_deleted_at",
    ]
    scan_rows, frame_rows = [], []
    for scan_id, s in enumerate(scans, start=1):
        row = dict(s, id=scan_id, storage_key=None, file_deleted_at=s["completed_at"])
        scan_rows.append([row[c] for c in scan_cols])  # seeded scans have no stored file
        for f in s["frames"]:
            frame_rows.append([scan_id, f["frame_index"], f["time_ms"], f["face_found"], f["score"]])
    out.append(insert("scans", scan_cols, scan_rows))
    out.append(insert("scan_frames", ["scan_id", "frame_index", "time_ms", "face_found", "score"], frame_rows))

    out.append(
        insert(
            "audit_logs",
            ["actor_id", "action", "target_type", "target_id", "created_at"],
            [[2, "model.activated", "model_version", "1", datetime(2026, 11, 1, 9, 5, 0)]],
        )
    )
    return "\n".join(out)


if __name__ == "__main__":
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(build_seed(), encoding="utf-8")
    print(f"Wrote {OUTPUT}")

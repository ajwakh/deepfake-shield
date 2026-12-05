"""The background scan: queued -> processing -> completed or failed.

The original file is deleted when analysis finishes, whether it succeeded or failed,
and the deletion is recorded in scans.file_deleted_at.
"""
import logging

from sqlalchemy import select

from app.audit import log_action
from app.db import SessionLocal
from app.detection.pipeline import analyse
from app.models import ModelVersion, Scan, ScanFrame, utcnow
from app.storage import get_storage

logger = logging.getLogger("deepfake_shield.jobs")

DEFAULT_THRESHOLD_REAL = 0.35
DEFAULT_THRESHOLD_FAKE = 0.65


def process_scan(scan_id: int) -> None:
    db = SessionLocal()
    storage = get_storage()
    try:
        scan = db.get(Scan, scan_id)
        if scan is None or scan.storage_key is None:
            return

        scan.status = "processing"
        db.commit()

        model = db.scalar(select(ModelVersion).where(ModelVersion.is_active.is_(True)))
        threshold_real = float(model.threshold_real) if model else DEFAULT_THRESHOLD_REAL
        threshold_fake = float(model.threshold_fake) if model else DEFAULT_THRESHOLD_FAKE

        try:
            result = analyse(storage.path(scan.storage_key), scan.media_type, threshold_real, threshold_fake)
            for frame in result.frames:
                db.add(
                    ScanFrame(
                        scan_id=scan.id,
                        frame_index=frame.index,
                        time_ms=frame.time_ms,
                        face_found=frame.face_found,
                        score=frame.score,
                    )
                )
            scan.model_version_id = model.id if model else None
            scan.label = result.label
            scan.score = result.score
            scan.explanation = result.explanation
            scan.frames_analysed = result.frames_analysed
            scan.faces_found = result.faces_found
            scan.status = "completed"
            scan.completed_at = utcnow()
            db.commit()
        except Exception:
            logger.exception("Scan %s failed", scan.public_id)
            db.rollback()
            scan = db.get(Scan, scan_id)
            scan.status = "failed"
            scan.error_message = "The file could not be analysed."
            scan.completed_at = utcnow()
            log_action(db, "scan.failed", target_type="scan", target_id=scan.public_id)
            db.commit()
    finally:
        _delete_original(db, scan_id)
        db.close()


def _delete_original(db, scan_id: int) -> None:
    """Remove the uploaded file and record when it was removed."""
    try:
        scan = db.get(Scan, scan_id)
        if scan is not None and scan.storage_key:
            get_storage().delete(scan.storage_key)
            scan.storage_key = None
            scan.file_deleted_at = utcnow()
            db.commit()
    except Exception:
        logger.exception("Could not delete the original for scan %s", scan_id)
        db.rollback()

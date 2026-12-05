"""Sweep: delete any original still stored after UPLOAD_RETENTION_MINUTES."""
import asyncio
import logging
from datetime import timedelta

from sqlalchemy import select

from app.config import get_settings
from app.db import SessionLocal
from app.models import Scan, utcnow
from app.storage import get_storage

logger = logging.getLogger("deepfake_shield.cleanup")

SWEEP_EVERY_SECONDS = 600


def sweep_expired_files() -> int:
    """Returns how many originals were deleted."""
    settings = get_settings()
    cutoff = utcnow() - timedelta(minutes=settings.upload_retention_minutes)
    storage = get_storage()
    deleted = 0

    db = SessionLocal()
    try:
        stale = db.scalars(
            select(Scan).where(Scan.storage_key.is_not(None), Scan.created_at < cutoff)
        ).all()
        for scan in stale:
            storage.delete(scan.storage_key)
            scan.storage_key = None
            scan.file_deleted_at = utcnow()
            if scan.status in ("queued", "processing"):
                scan.status = "failed"  # it never finished, for example after a restart
                scan.error_message = "The scan did not finish in time."
                scan.completed_at = utcnow()
            deleted += 1
        db.commit()
    finally:
        db.close()
    return deleted


async def sweep_forever() -> None:
    while True:
        try:
            count = await asyncio.to_thread(sweep_expired_files)
            if count:
                logger.info("Sweep deleted %s expired original(s)", count)
        except Exception:
            logger.exception("Sweep failed")
        await asyncio.sleep(SWEEP_EVERY_SECONDS)

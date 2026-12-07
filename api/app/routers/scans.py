"""Scans: upload, list, read, delete, report."""
import os
from datetime import timedelta
from uuid import uuid4

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, Response, UploadFile
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.db import get_db
from app.detection.frames import decode_image_bytes, inspect_video
from app.jobs import process_scan
from app.models import Report, Scan, User, utcnow
from app.reports import build_report
from app.schemas import Page, ScanDetailOut, ScanOut, scan_out
from app.security import get_current_user
from app.storage import get_storage

router = APIRouter(prefix="/api/scans", tags=["scans"])

MAX_IMAGE_BYTES = 10 * 1024 * 1024
MAX_VIDEO_BYTES = 50 * 1024 * 1024
MAX_VIDEO_SECONDS = 30

IMAGE_TYPES = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}
VIDEO_TYPES = {"video/mp4": ".mp4", "video/webm": ".webm", "video/quicktime": ".mov"}

CHUNK = 1024 * 1024


async def _read_limited(file: UploadFile, limit: int) -> bytes:
    """Read the upload, stopping as soon as it is larger than the limit."""
    data = bytearray()
    while chunk := await file.read(CHUNK):
        data.extend(chunk)
        if len(data) > limit:
            raise HTTPException(
                status_code=413,
                detail=f"That file is too large. The limit is {limit // (1024 * 1024)} MB.",
            )
    return bytes(data)


def _find_own_scan(db: Session, user: User, public_id: str) -> Scan:
    """A scan that is not yours is a 404, so nobody can probe which ids exist."""
    scan = db.scalar(
        select(Scan).where(Scan.public_id == public_id, Scan.user_id == user.id)
    )
    if scan is None:
        raise HTTPException(status_code=404, detail="Scan not found.")
    return scan


@router.post("", response_model=ScanOut, status_code=202)
async def upload_scan(
    file: UploadFile,
    background_tasks: BackgroundTasks,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    settings = get_settings()
    mime = (file.content_type or "").lower()

    if mime in IMAGE_TYPES:
        media_type, extension, limit = "image", IMAGE_TYPES[mime], MAX_IMAGE_BYTES
    elif mime in VIDEO_TYPES:
        media_type, extension, limit = "video", VIDEO_TYPES[mime], MAX_VIDEO_BYTES
    else:
        raise HTTPException(
            status_code=415,
            detail="Use a JPEG, PNG or WebP image, or an MP4, WebM or MOV video.",
        )

    started_last_hour = db.scalar(
        select(func.count())
        .select_from(Scan)
        .where(Scan.user_id == user.id, Scan.created_at >= utcnow() - timedelta(hours=1))
    )
    if started_last_hour >= settings.scans_per_hour:
        raise HTTPException(
            status_code=429, detail="You have reached the limit of scans per hour. Try again later."
        )

    data = await _read_limited(file, limit)  # 413 if too large

    # The browser checks too, but a browser check is a convenience, not a control:
    # check the real content here.
    storage = get_storage()
    key = f"{uuid4().hex}{extension}"  # a generated name, never the user's file name

    if media_type == "image":
        if decode_image_bytes(data) is None:
            raise HTTPException(status_code=422, detail="That file could not be read as an image.")
        storage.save(key, data)
    else:
        storage.save(key, data)
        info = inspect_video(storage.path(key))
        if info is None:
            storage.delete(key)
            raise HTTPException(status_code=422, detail="That file could not be read as a video.")
        if info[2] > MAX_VIDEO_SECONDS:
            storage.delete(key)
            raise HTTPException(
                status_code=422, detail=f"Videos can be at most {MAX_VIDEO_SECONDS} seconds."
            )

    scan = Scan(
        public_id=str(uuid4()),
        user_id=user.id,
        media_type=media_type,
        original_name=os.path.basename(file.filename or "upload")[:255] or "upload",
        mime_type=mime,
        size_bytes=len(data),
        storage_key=key,
        status="queued",
    )
    db.add(scan)
    db.commit()

    background_tasks.add_task(process_scan, scan.id)
    return scan_out(scan)


@router.get("", response_model=Page[ScanOut])
def list_scans(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    label: str | None = Query(None, pattern="^(real|uncertain|likely_fake)$"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conditions = [Scan.user_id == user.id]  # own scans only
    if label:
        conditions.append(Scan.label == label)

    total = db.scalar(select(func.count()).select_from(Scan).where(*conditions))
    scans = db.scalars(
        select(Scan)
        .where(*conditions)
        .order_by(Scan.created_at.desc(), Scan.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()
    return Page[ScanOut](
        items=[scan_out(s) for s in scans], total=total, page=page, page_size=page_size
    )


@router.get("/{scan_id}", response_model=ScanDetailOut)
def get_scan(scan_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return scan_out(_find_own_scan(db, user, scan_id), detail=True)


@router.delete("/{scan_id}", status_code=204)
def delete_scan(scan_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    scan = _find_own_scan(db, user, scan_id)
    if scan.storage_key:
        get_storage().delete(scan.storage_key)
    db.delete(scan)
    db.commit()


@router.get("/{scan_id}/report")
def get_report(scan_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    scan = _find_own_scan(db, user, scan_id)
    if scan.status != "completed":
        raise HTTPException(
            status_code=409, detail="The report is available once the scan has completed."
        )

    pdf = build_report(scan)  # generated on request, not stored
    db.add(Report(scan_id=scan.id, user_id=user.id))  # one row per download
    db.commit()
    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="deepfake-shield-report-{scan.public_id}.pdf"'},
    )

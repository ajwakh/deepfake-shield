"""Admin: statistics, users, logs and model versions.

Every route answers 401 without a token and 403 for a user who is not an admin
(the dependency on the router does it for all of them).
"""
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_, select, update
from sqlalchemy.orm import Session

from app.audit import log_action
from app.db import get_db
from app.models import AuditLog, ModelVersion, Scan, User, utcnow
from app.schemas import (
    AdminUserOut,
    LogOut,
    ModelVersionOut,
    Page,
    UserOut,
    UserPatch,
    model_version_out,
)
from app.security import require_admin

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/stats")
def stats(days: int = Query(30, ge=1, le=365), db: Session = Depends(get_db)):
    since = utcnow() - timedelta(days=days)

    def count_scans(*conditions) -> int:
        return db.scalar(select(func.count()).select_from(Scan).where(*conditions)) or 0

    by_day_rows = db.execute(
        select(func.date(Scan.created_at), func.count())
        .where(Scan.created_at >= since)
        .group_by(func.date(Scan.created_at))
        .order_by(func.date(Scan.created_at))
    ).all()
    by_label_rows = dict(
        db.execute(
            select(Scan.label, func.count()).where(Scan.label.is_not(None)).group_by(Scan.label)
        ).all()
    )

    return {
        "totals": {
            "users": db.scalar(select(func.count()).select_from(User)) or 0,
            "scans": count_scans(),
            "completed": count_scans(Scan.status == "completed"),
            "failed": count_scans(Scan.status == "failed"),
        },
        "by_day": [{"day": str(day), "scans": count} for day, count in by_day_rows],
        "by_label": {
            "real": by_label_rows.get("real", 0),
            "uncertain": by_label_rows.get("uncertain", 0),
            "likely_fake": by_label_rows.get("likely_fake", 0),
        },
    }


@router.get("/users", response_model=Page[AdminUserOut])
def list_users(
    query: str = Query("", max_length=100),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    conditions = []
    if query.strip():
        like = f"%{query.strip().lower()}%"
        conditions.append(or_(func.lower(User.name).like(like), func.lower(User.email).like(like)))

    total = db.scalar(select(func.count()).select_from(User).where(*conditions)) or 0
    rows = db.execute(
        select(User, func.count(Scan.id))
        .outerjoin(Scan, Scan.user_id == User.id)
        .where(*conditions)
        .group_by(User.id)
        .order_by(User.id)
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    items = [
        AdminUserOut(
            **UserOut.model_validate(user).model_dump(),
            scan_count=scan_count,
            last_login_at=user.last_login_at,
        )
        for user, scan_count in rows
    ]
    return Page[AdminUserOut](items=items, total=total, page=page, page_size=page_size)


@router.patch("/users/{user_id}", response_model=UserOut)
def patch_user(
    user_id: int,
    body: UserPatch,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    target = db.get(User, user_id)
    if target is None:
        raise HTTPException(status_code=404, detail="User not found.")
    if body.is_active is None and body.role is None:
        raise HTTPException(status_code=422, detail="Send is_active or role.")

    if target.id == admin.id and (body.is_active is False or body.role == "user"):
        raise HTTPException(
            status_code=409, detail="You cannot disable or demote your own account."
        )

    if body.is_active is not None and body.is_active != target.is_active:
        target.is_active = body.is_active
        log_action(
            db, "user.enabled" if body.is_active else "user.disabled",
            actor_id=admin.id, target_type="user", target_id=target.id,
        )
    if body.role is not None and body.role != target.role:
        target.role = body.role
        log_action(
            db, "user.role_changed", actor_id=admin.id, target_type="user",
            target_id=target.id, details={"role": body.role},
        )
    db.commit()
    return target


@router.get("/logs", response_model=Page[LogOut])
def list_logs(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    total = db.scalar(select(func.count()).select_from(AuditLog)) or 0
    rows = db.execute(
        select(AuditLog, User.email)
        .outerjoin(User, User.id == AuditLog.actor_id)
        .order_by(AuditLog.created_at.desc(), AuditLog.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()
    items = [
        LogOut(
            id=log.id,
            actor=email or "system",
            action=log.action,
            target=f"{log.target_type}:{log.target_id}" if log.target_type else "",
            created_at=log.created_at,
        )
        for log, email in rows
    ]
    return Page[LogOut](items=items, total=total, page=page, page_size=page_size)


@router.get("/model-versions", response_model=list[ModelVersionOut])
def list_model_versions(db: Session = Depends(get_db)):
    return [model_version_out(m) for m in db.scalars(select(ModelVersion).order_by(ModelVersion.id))]


@router.post("/model-versions/{version_id}/activate", response_model=ModelVersionOut)
def activate_model_version(
    version_id: int, admin: User = Depends(require_admin), db: Session = Depends(get_db)
):
    target = db.get(ModelVersion, version_id)
    if target is None:
        raise HTTPException(status_code=404, detail="Model version not found.")

    # Exactly one version is active.
    db.execute(update(ModelVersion).values(is_active=False))
    target.is_active = True
    log_action(
        db, "model.activated", actor_id=admin.id, target_type="model_version",
        target_id=target.id, details={"version": target.version},
    )
    db.commit()
    return model_version_out(target)

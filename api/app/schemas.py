"""Request and response shapes (Pydantic), matching docs/api-contract.md."""
import re
from datetime import datetime
from typing import Annotated, Generic, Literal, TypeVar

from pydantic import BaseModel, ConfigDict, Field, PlainSerializer, field_validator

# Times leave the API as ISO 8601 in UTC, for example 2026-11-10T09:12:00Z.
UtcDatetime = Annotated[
    datetime,
    PlainSerializer(lambda v: v.strftime("%Y-%m-%dT%H:%M:%SZ"), return_type=str, when_used="json"),
]

T = TypeVar("T")


class Page(BaseModel, Generic[T]):
    items: list[T]
    total: int
    page: int
    page_size: int


# ----- accounts -----

EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class RegisterIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str = Field(max_length=190)
    password: str = Field(min_length=10, max_length=128)

    @field_validator("email")
    @classmethod
    def email_looks_valid(cls, value: str) -> str:
        if not EMAIL_PATTERN.match(value.strip()):
            raise ValueError("Enter a valid email address.")
        return value.strip()


class LoginIn(BaseModel):
    email: str = Field(max_length=190)
    password: str = Field(max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    role: Literal["user", "admin"]
    is_active: bool
    created_at: UtcDatetime


class LoginOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserOut


# ----- scans -----

class FrameOut(BaseModel):
    index: int
    time_ms: int
    face_found: bool
    score: float | None


class ScanOut(BaseModel):
    id: str
    status: Literal["queued", "processing", "completed", "failed"]
    media_type: Literal["image", "video"]
    original_name: str
    label: Literal["real", "uncertain", "likely_fake"] | None
    score: float | None
    explanation: str | None
    frames_analysed: int
    faces_found: int
    model_version: str | None
    created_at: UtcDatetime
    completed_at: UtcDatetime | None
    error: str | None


class ScanDetailOut(ScanOut):
    frames: list[FrameOut]


def scan_out(scan, detail: bool = False) -> ScanOut | ScanDetailOut:
    """Build the API shape from a Scan row. The database id is never included."""
    data = dict(
        id=scan.public_id,
        status=scan.status,
        media_type=scan.media_type,
        original_name=scan.original_name,
        label=scan.label,
        score=float(scan.score) if scan.score is not None else None,
        explanation=scan.explanation,
        frames_analysed=scan.frames_analysed,
        faces_found=scan.faces_found,
        model_version=scan.model_version.version if scan.model_version else None,
        created_at=scan.created_at,
        completed_at=scan.completed_at,
        error=scan.error_message,
    )
    if detail:
        frames = [
            FrameOut(
                index=f.frame_index,
                time_ms=f.time_ms,
                face_found=f.face_found,
                score=float(f.score) if f.score is not None else None,
            )
            for f in scan.frames
        ]
        return ScanDetailOut(**data, frames=frames)
    return ScanOut(**data)


# ----- admin -----

class AdminUserOut(UserOut):
    scan_count: int
    last_login_at: UtcDatetime | None


class UserPatch(BaseModel):
    is_active: bool | None = None
    role: Literal["user", "admin"] | None = None


class LogOut(BaseModel):
    id: int
    actor: str
    action: str
    target: str
    created_at: UtcDatetime


class ModelVersionOut(BaseModel):
    id: int
    version: str
    architecture: str
    threshold_real: float
    threshold_fake: float
    metric_accuracy: float | None
    metric_precision: float | None
    metric_recall: float | None
    metric_f1: float | None
    metric_auc: float | None
    is_active: bool
    released_at: UtcDatetime
    notes: str | None


def _num(value):
    return float(value) if value is not None else None


def model_version_out(m) -> ModelVersionOut:
    return ModelVersionOut(
        id=m.id,
        version=m.version,
        architecture=m.architecture,
        threshold_real=float(m.threshold_real),
        threshold_fake=float(m.threshold_fake),
        metric_accuracy=_num(m.metric_accuracy),
        metric_precision=_num(m.metric_precision),
        metric_recall=_num(m.metric_recall),
        metric_f1=_num(m.metric_f1),
        metric_auc=_num(m.metric_auc),
        is_active=m.is_active,
        released_at=m.released_at,
        notes=m.notes,
    )

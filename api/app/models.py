"""The six tables from the API contract (section 4), as SQLAlchemy models."""
from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import (
    JSON,
    BigInteger,
    Boolean,
    DateTime,
    Enum,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    SmallInteger,
    String,
    Text,
    UniqueConstraint,
    false,
    text,
    true,
)
from sqlalchemy.dialects import mysql
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

TABLE_OPTIONS = {"mysql_engine": "InnoDB", "mysql_charset": "utf8mb4"}

# UNSIGNED on MySQL, plain integers on SQLite (used for quick local runs).
UInt = Integer().with_variant(mysql.INTEGER(unsigned=True), "mysql")
USmallInt = SmallInteger().with_variant(mysql.SMALLINT(unsigned=True), "mysql")
UBigInt = (
    BigInteger()
    .with_variant(Integer(), "sqlite")
    .with_variant(mysql.BIGINT(unsigned=True), "mysql")
)


def utcnow() -> datetime:
    """Times are stored as naive UTC."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"
    __table_args__ = TABLE_OPTIONS

    id: Mapped[int] = mapped_column(UInt, primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(190), unique=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(
        Enum("user", "admin", name="user_role"),
        default="user",
        server_default="user",
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, server_default=true()
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)


class ModelVersion(Base):
    __tablename__ = "model_versions"
    __table_args__ = TABLE_OPTIONS

    id: Mapped[int] = mapped_column(UInt, primary_key=True)
    version: Mapped[str] = mapped_column(String(40), unique=True)
    architecture: Mapped[str] = mapped_column(String(60))
    threshold_real: Mapped[Decimal] = mapped_column(
        Numeric(4, 3), default=Decimal("0.350"), server_default="0.350"
    )
    threshold_fake: Mapped[Decimal] = mapped_column(
        Numeric(4, 3), default=Decimal("0.650"), server_default="0.650"
    )
    metric_accuracy: Mapped[Decimal | None] = mapped_column(Numeric(5, 4), nullable=True)
    metric_precision: Mapped[Decimal | None] = mapped_column(Numeric(5, 4), nullable=True)
    metric_recall: Mapped[Decimal | None] = mapped_column(Numeric(5, 4), nullable=True)
    metric_f1: Mapped[Decimal | None] = mapped_column(Numeric(5, 4), nullable=True)
    metric_auc: Mapped[Decimal | None] = mapped_column(Numeric(5, 4), nullable=True)
    is_active: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default=false()
    )
    released_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)


class Scan(Base):
    __tablename__ = "scans"
    __table_args__ = (
        Index("ix_scans_user_id_created_at", "user_id", "created_at"),
        TABLE_OPTIONS,
    )

    id: Mapped[int] = mapped_column(UInt, primary_key=True)  # never sent to the browser
    public_id: Mapped[str] = mapped_column(String(36), unique=True)  # the API's id
    user_id: Mapped[int] = mapped_column(
        UInt, ForeignKey("users.id", ondelete="CASCADE")
    )
    model_version_id: Mapped[int | None] = mapped_column(
        UInt, ForeignKey("model_versions.id"), nullable=True
    )
    media_type: Mapped[str] = mapped_column(Enum("image", "video", name="media_type"))
    original_name: Mapped[str] = mapped_column(String(255))
    mime_type: Mapped[str] = mapped_column(String(80))
    size_bytes: Mapped[int] = mapped_column(UInt)
    storage_key: Mapped[str | None] = mapped_column(String(120), nullable=True)
    status: Mapped[str] = mapped_column(
        Enum("queued", "processing", "completed", "failed", name="scan_status"),
        default="queued",
        server_default="queued",
    )
    label: Mapped[str | None] = mapped_column(
        Enum("real", "uncertain", "likely_fake", name="scan_label"), nullable=True
    )
    score: Mapped[Decimal | None] = mapped_column(Numeric(5, 4), nullable=True)
    explanation: Mapped[str | None] = mapped_column(Text, nullable=True)
    error_message: Mapped[str | None] = mapped_column(String(255), nullable=True)
    frames_analysed: Mapped[int] = mapped_column(
        USmallInt, default=0, server_default=text("0")
    )
    faces_found: Mapped[int] = mapped_column(
        USmallInt, default=0, server_default=text("0")
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    file_deleted_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    frames: Mapped[list["ScanFrame"]] = relationship(
        order_by="ScanFrame.frame_index",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    model_version: Mapped["ModelVersion | None"] = relationship()


class ScanFrame(Base):
    __tablename__ = "scan_frames"
    __table_args__ = (
        UniqueConstraint("scan_id", "frame_index", name="uq_scan_frames_scan_id_frame_index"),
        TABLE_OPTIONS,
    )

    id: Mapped[int] = mapped_column(UInt, primary_key=True)
    scan_id: Mapped[int] = mapped_column(UInt, ForeignKey("scans.id", ondelete="CASCADE"))
    frame_index: Mapped[int] = mapped_column(USmallInt)
    time_ms: Mapped[int] = mapped_column(UInt)
    face_found: Mapped[bool] = mapped_column(Boolean)
    score: Mapped[Decimal | None] = mapped_column(Numeric(5, 4), nullable=True)


class Report(Base):
    __tablename__ = "reports"
    __table_args__ = TABLE_OPTIONS

    id: Mapped[int] = mapped_column(UInt, primary_key=True)
    scan_id: Mapped[int] = mapped_column(UInt, ForeignKey("scans.id", ondelete="CASCADE"))
    user_id: Mapped[int] = mapped_column(UInt, ForeignKey("users.id", ondelete="CASCADE"))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)


class AuditLog(Base):
    __tablename__ = "audit_logs"
    __table_args__ = TABLE_OPTIONS

    id: Mapped[int] = mapped_column(UBigInt, primary_key=True)
    actor_id: Mapped[int | None] = mapped_column(
        UInt, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    action: Mapped[str] = mapped_column(String(80))
    target_type: Mapped[str | None] = mapped_column(String(40), nullable=True)
    target_id: Mapped[str | None] = mapped_column(String(40), nullable=True)
    details: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, index=True)

"""Quick local start: python -m app.seed

Creates the tables (if needed) and adds the demo users, model version and scans.
For MySQL you can load database/seed.sql instead. Safe to run twice.
"""
from sqlalchemy import func, select

from app.db import SessionLocal, engine
from app.models import Base, ModelVersion, Scan, ScanFrame, User, utcnow
from app.security import hash_password
from app.seed_data import DEMO_PASSWORD, MODEL_VERSION, USERS, build_scans


def seed() -> None:
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        if db.scalar(select(func.count()).select_from(User)):
            print("The database already has users, so nothing was added.")
            return

        password_hash = hash_password(DEMO_PASSWORD)
        for user in USERS:
            db.add(User(**user, password_hash=password_hash, is_active=True, created_at=utcnow()))
        db.add(ModelVersion(**MODEL_VERSION))
        db.flush()

        for item in build_scans():
            frames = item.pop("frames")
            scan = Scan(**item, file_deleted_at=item["completed_at"])
            scan.frames = [ScanFrame(**frame) for frame in frames]
            db.add(scan)
        db.commit()

    print("Demo data added. Sign in as user@example.test or admin@example.test")
    print(f"with the password {DEMO_PASSWORD}")


if __name__ == "__main__":
    seed()

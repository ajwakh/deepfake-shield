"""Write database/schema.sql from the SQLAlchemy models, so the two never drift.

Run from the api folder:  python -m scripts.export_schema
"""
from pathlib import Path

from sqlalchemy.dialects import mysql
from sqlalchemy.schema import CreateIndex, CreateTable

from app.models import Base

OUTPUT = Path(__file__).resolve().parents[2] / "database" / "schema.sql"


def build_schema() -> str:
    dialect = mysql.dialect()
    parts = [
        "-- DeepFake Shield database schema (MySQL 8, InnoDB).",
        "-- Generated from api/app/models.py by: python -m scripts.export_schema",
        "-- Do not edit by hand: change the models and export again.",
        "",
        "SET NAMES utf8mb4;",
        "",
    ]
    for table in Base.metadata.sorted_tables:  # parents before children
        parts.append(str(CreateTable(table).compile(dialect=dialect)).strip() + ";")
        for index in sorted(table.indexes, key=lambda i: i.name or ""):
            parts.append(str(CreateIndex(index).compile(dialect=dialect)).strip() + ";")
        parts.append("")
    return "\n".join(parts)


if __name__ == "__main__":
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(build_schema(), encoding="utf-8")
    print(f"Wrote {OUTPUT}")

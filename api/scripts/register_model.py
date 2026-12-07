"""Record a trained model in the database with its MEASURED numbers, and make it the active one.

Run from the api folder, after training (use the thresholds printed in the notebook / model card):

    python -m scripts.register_model --threshold-real 0.35 --threshold-fake 0.65

The measured accuracy, precision, recall, F1 and AUC are read from ../model/metrics.json.
"""
import argparse
import json
from pathlib import Path

from sqlalchemy import select, update

from app.audit import log_action
from app.db import SessionLocal, engine
from app.models import Base, ModelVersion, utcnow

DEFAULT_METRICS = Path(__file__).resolve().parents[2] / "model" / "metrics.json"
METRIC_KEYS = ("accuracy", "precision", "recall", "f1", "auc")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--version", default="effnet-b0-v1")
    parser.add_argument("--architecture", default="EfficientNet-B0")
    parser.add_argument("--threshold-real", type=float, required=True)
    parser.add_argument("--threshold-fake", type=float, required=True)
    parser.add_argument("--metrics", type=Path, default=DEFAULT_METRICS)
    parser.add_argument("--notes", default="Trained in Google Colab and exported to ONNX.")
    args = parser.parse_args()

    if not 0 < args.threshold_real < args.threshold_fake < 1:
        raise SystemExit("The thresholds must satisfy 0 < threshold-real < threshold-fake < 1.")

    metrics = json.loads(args.metrics.read_text(encoding="utf-8"))
    missing = [key for key in METRIC_KEYS if not isinstance(metrics.get(key), (int, float))]
    if missing:
        raise SystemExit(f"{args.metrics} must hold numbers for: {', '.join(missing)}")

    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        row = db.scalar(select(ModelVersion).where(ModelVersion.version == args.version))
        if row is None:
            row = ModelVersion(version=args.version, architecture=args.architecture)
            db.add(row)

        row.architecture = args.architecture
        row.threshold_real = args.threshold_real
        row.threshold_fake = args.threshold_fake
        for key in METRIC_KEYS:
            setattr(row, f"metric_{key}", metrics[key])
        row.notes = args.notes
        row.released_at = row.released_at or utcnow()

        db.flush()
        db.execute(update(ModelVersion).values(is_active=False))  # exactly one active version
        row.is_active = True
        log_action(db, "model.activated", target_type="model_version", target_id=row.id,
                   details={"version": row.version})
        db.commit()

    print(f"Registered and activated {args.version}")
    print(f"  thresholds: real {args.threshold_real}, fake {args.threshold_fake}")
    print("  measured:   " + ", ".join(f"{key} {metrics[key]}" for key in METRIC_KEYS))


if __name__ == "__main__":
    main()

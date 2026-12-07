"""The scoring step: load the exported ONNX model and score face crops.

At start-up the API downloads model.onnx from MODEL_URL into api/models/ (the weights are
never committed to Git) and opens it with onnxruntime.

If there is no model file and no MODEL_URL, the API still runs with a clearly marked
demo scorer, so the rest of the system can be developed and tested. Every explanation
says so while the demo scorer is in use.
"""
import hashlib
import logging
import threading
import urllib.request
from pathlib import Path
from urllib.parse import urlparse

import cv2
import numpy as np
import onnxruntime as ort

from app.config import get_settings

logger = logging.getLogger("deepfake_shield.model")

MODEL_FILE_NAME = "model.onnx"
DOWNLOAD_TIMEOUT_SECONDS = 120

_lock = threading.Lock()
_session: ort.InferenceSession | None = None
_input_name = "input"


def model_path() -> Path:
    return Path(get_settings().model_dir).resolve() / MODEL_FILE_NAME


def is_placeholder() -> bool:
    """True while no real model is loaded and the demo scorer is used."""
    return _session is None


def reset_model() -> None:
    """Forget the loaded model (used by tests)."""
    global _session
    with _lock:
        _session = None


def _sha256_of(path: Path) -> str:
    digest = hashlib.sha256()
    with open(path, "rb") as file:
        while chunk := file.read(1024 * 1024):
            digest.update(chunk)
    return digest.hexdigest()


def _download(url: str, destination: Path) -> None:
    if urlparse(url).scheme not in ("https", "file"):
        raise ValueError("MODEL_URL must start with https://")
    destination.parent.mkdir(parents=True, exist_ok=True)
    temporary = destination.with_suffix(".download")
    try:
        with urllib.request.urlopen(url, timeout=DOWNLOAD_TIMEOUT_SECONDS) as response, open(temporary, "wb") as out:
            while chunk := response.read(1024 * 1024):
                out.write(chunk)
        temporary.replace(destination)  # only a complete download ever becomes model.onnx
    finally:
        temporary.unlink(missing_ok=True)


def load_model(force: bool = False) -> bool:
    """Download (if needed) and open the model. Returns True if a real model is loaded."""
    global _session, _input_name
    with _lock:
        if _session is not None and not force:
            return True
        _session = None

        settings = get_settings()
        path = model_path()
        try:
            if not path.exists():
                if not settings.model_url:
                    logger.warning("No model file and MODEL_URL is empty: using the demo scorer.")
                    return False
                host = urlparse(settings.model_url).netloc or "local file"
                logger.info("Downloading the model from %s", host)
                _download(settings.model_url, path)

            if settings.model_sha256 and _sha256_of(path) != settings.model_sha256.strip().lower():
                path.unlink(missing_ok=True)  # never keep a file that does not match
                raise ValueError("model.onnx does not match MODEL_SHA256.")

            _session = ort.InferenceSession(str(path), providers=["CPUExecutionProvider"])
            _input_name = _session.get_inputs()[0].name
            logger.info("Model loaded: %s", path.name)
            return True
        except Exception:
            logger.exception("The model could not be loaded: using the demo scorer.")
            _session = None
            return False


def _demo_score(crop: np.ndarray) -> float:
    """A repeatable pseudo-score. Only used while no real model is loaded."""
    digest = hashlib.sha256(crop.tobytes()).digest()
    return int.from_bytes(digest[:4], "big") / 2**32


def score_faces(crops: list[np.ndarray]) -> list[float]:
    """A fake score from 0 to 1 for each 224 x 224 BGR face crop."""
    if not crops:
        return []
    if _session is None:
        return [_demo_score(crop) for crop in crops]

    # Same input the model was exported with: RGB, 0 to 1, shape N x 3 x 224 x 224.
    batch = np.stack([cv2.cvtColor(crop, cv2.COLOR_BGR2RGB) for crop in crops]).astype(np.float32) / 255.0
    batch = np.ascontiguousarray(batch.transpose(0, 3, 1, 2))
    output = _session.run(None, {_input_name: batch})[0]
    return [float(min(1.0, max(0.0, score))) for score in np.asarray(output).reshape(-1)]

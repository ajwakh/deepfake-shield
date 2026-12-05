"""The scoring step.

PLACEHOLDER: the trained model is added in Week 5 (exported to ONNX and loaded with
onnxruntime). Until then this returns a repeatable pseudo-score from the crop so the
whole pipeline (statuses, frames, labels, explanation, deletion) can be built and tested.
Replace score_face() and set MODEL_IS_PLACEHOLDER = False in Week 5.
"""
import hashlib

import numpy as np

MODEL_IS_PLACEHOLDER = True


def score_face(crop: np.ndarray) -> float:
    """A fake score from 0 to 1 for one 224 x 224 face crop."""
    digest = hashlib.sha256(crop.tobytes()).digest()
    return int.from_bytes(digest[:4], "big") / 2**32

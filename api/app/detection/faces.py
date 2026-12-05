"""Find the largest face in a frame and crop it the same way in training and in the API."""
from functools import lru_cache

import cv2
import numpy as np

CROP_SIZE = 224
MARGIN = 0.20  # 20 percent of the face box on every side


@lru_cache
def _detector() -> cv2.CascadeClassifier:
    path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
    detector = cv2.CascadeClassifier(path)
    if detector.empty():
        raise RuntimeError("The face detector file could not be loaded.")
    return detector


def crop_largest_face(frame: np.ndarray) -> np.ndarray | None:
    """Returns a 224 x 224 crop of the largest face, or None if no face is found."""
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    boxes = _detector().detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(40, 40))
    if len(boxes) == 0:
        return None

    x, y, w, h = max(boxes, key=lambda box: box[2] * box[3])
    margin_x, margin_y = int(w * MARGIN), int(h * MARGIN)
    height, width = frame.shape[:2]
    left, top = max(0, x - margin_x), max(0, y - margin_y)
    right, bottom = min(width, x + w + margin_x), min(height, y + h + margin_y)
    crop = frame[top:bottom, left:right]
    return cv2.resize(crop, (CROP_SIZE, CROP_SIZE))

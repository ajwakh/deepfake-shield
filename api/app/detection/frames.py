"""Reading frames from an uploaded image or video with OpenCV."""
from pathlib import Path

import cv2
import numpy as np

FRAMES_PER_VIDEO = 16


def decode_image_bytes(data: bytes):
    """Returns the image, or None if the bytes are not a readable image."""
    array = np.frombuffer(data, dtype=np.uint8)
    return cv2.imdecode(array, cv2.IMREAD_COLOR)


def inspect_video(path: Path) -> tuple[int, float, float] | None:
    """Returns (frame_count, fps, duration_seconds), or None if it cannot be read as a video."""
    capture = cv2.VideoCapture(str(path))
    try:
        if not capture.isOpened():
            return None
        frame_count = int(capture.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = float(capture.get(cv2.CAP_PROP_FPS))
        ok, _ = capture.read()
        if not ok or frame_count <= 0 or fps <= 0:
            return None
        return frame_count, fps, frame_count / fps
    finally:
        capture.release()


def read_image_frames(path: Path) -> list[tuple[int, int, np.ndarray]]:
    """An image is one frame: (index, time_ms, pixels)."""
    image = cv2.imread(str(path), cv2.IMREAD_COLOR)
    if image is None:
        raise ValueError("The image could not be read.")
    return [(0, 0, image)]


def sample_video_frames(path: Path, count: int = FRAMES_PER_VIDEO) -> list[tuple[int, int, np.ndarray]]:
    """Sample frames evenly across the video: (index, time_ms, pixels)."""
    capture = cv2.VideoCapture(str(path))
    try:
        if not capture.isOpened():
            raise ValueError("The video could not be opened.")
        total = int(capture.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = float(capture.get(cv2.CAP_PROP_FPS)) or 25.0
        if total <= 0:
            raise ValueError("The video has no frames.")

        positions = sorted(set(int(p) for p in np.linspace(0, total - 1, num=count)))
        frames = []
        for index, position in enumerate(positions):
            capture.set(cv2.CAP_PROP_POS_FRAMES, position)
            ok, pixels = capture.read()
            if ok:
                frames.append((index, int(position / fps * 1000), pixels))
        if not frames:
            raise ValueError("No frames could be read from the video.")
        return frames
    finally:
        capture.release()

"""Plain-language explanations built only from evidence, never invented."""
from app.detection.model import MODEL_IS_PLACEHOLDER

PLACEHOLDER_NOTE = " This is a demo score: the trained model is added in Week 5."


def _frames(count: int) -> str:
    return f"{count} frame" if count == 1 else f"{count} frames"


def build_explanation(
    frames_analysed: int,
    faces_found: int,
    above_threshold: int,
    highest: float | None,
    threshold_fake: float,
) -> str:
    if faces_found == 0 or highest is None:
        text = (
            f"No clear face could be found in the {_frames(frames_analysed)} analysed, "
            "so no reliable score could be given."
        )
    else:
        text = (
            f"A face was found in {faces_found} of {_frames(frames_analysed)}. "
            f"{above_threshold} of them scored above {threshold_fake:g}, "
            f"the highest at {highest:.2f}."
        )
    return text + (PLACEHOLDER_NOTE if MODEL_IS_PLACEHOLDER else "")

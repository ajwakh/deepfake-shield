"""Turn an uploaded file into frame scores, one scan score, a label and an explanation."""
import math
from dataclasses import dataclass
from pathlib import Path

from app.detection.explain import build_explanation
from app.detection.faces import crop_largest_face
from app.detection.frames import read_image_frames, sample_video_frames
from app.detection.model import score_faces


@dataclass
class FrameResult:
    index: int
    time_ms: int
    face_found: bool
    score: float | None


@dataclass
class AnalysisResult:
    frames: list[FrameResult]
    score: float | None
    label: str
    explanation: str
    frames_analysed: int
    faces_found: int


def label_for(score: float, threshold_real: float, threshold_fake: float) -> str:
    if score < threshold_real:
        return "real"
    if score < threshold_fake:
        return "uncertain"
    return "likely_fake"


def analyse(path: Path, media_type: str, threshold_real: float, threshold_fake: float) -> AnalysisResult:
    raw_frames = read_image_frames(path) if media_type == "image" else sample_video_frames(path)

    # Find the largest face in every frame, then score all the face crops with the model.
    crops = [crop_largest_face(pixels) for _, _, pixels in raw_frames]
    face_scores = iter(score_faces([crop for crop in crops if crop is not None]))

    frames: list[FrameResult] = []
    for (index, time_ms, _), crop in zip(raw_frames, crops):
        if crop is None:
            frames.append(FrameResult(index, time_ms, False, None))
        else:
            frames.append(FrameResult(index, time_ms, True, round(next(face_scores), 4)))

    scores = sorted((f.score for f in frames if f.score is not None), reverse=True)
    faces_found = len(scores)

    if faces_found == 0:
        # No face in any frame: the scan completes as uncertain.
        return AnalysisResult(
            frames=frames,
            score=None,
            label="uncertain",
            explanation=build_explanation(len(frames), 0, 0, None, threshold_fake),
            frames_analysed=len(frames),
            faces_found=0,
        )

    # The scan's score is the mean of the highest half of the frame scores.
    top_half = scores[: math.ceil(len(scores) / 2)]
    scan_score = round(sum(top_half) / len(top_half), 4)
    above = sum(1 for s in scores if s >= threshold_fake)

    return AnalysisResult(
        frames=frames,
        score=scan_score,
        label=label_for(scan_score, threshold_real, threshold_fake),
        explanation=build_explanation(len(frames), faces_found, above, scores[0], threshold_fake),
        frames_analysed=len(frames),
        faces_found=faces_found,
    )

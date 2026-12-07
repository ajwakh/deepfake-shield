"""The model loader: download from MODEL_URL, open with onnxruntime, score face crops."""
import hashlib

import cv2
import numpy as np
import pytest

from app.config import get_settings
from app.detection import model as detection_model
from app.detection.pipeline import analyse

onnx = pytest.importorskip("onnx")
from onnx import TensorProto, helper  # noqa: E402


def build_tiny_model(path):
    """A stand-in for the trained model: score = sigmoid(average pixel value)."""
    graph = helper.make_graph(
        [
            helper.make_node("ReduceMean", ["input"], ["mean"], axes=[1, 2, 3], keepdims=0),
            helper.make_node("Unsqueeze", ["mean"], ["column"], axes=[1]),
            helper.make_node("Sigmoid", ["column"], ["fake_score"]),
        ],
        "tiny",
        [helper.make_tensor_value_info("input", TensorProto.FLOAT, ["batch", 3, 224, 224])],
        [helper.make_tensor_value_info("fake_score", TensorProto.FLOAT, ["batch", 1])],
    )
    model = helper.make_model(graph, opset_imports=[helper.make_opsetid("", 11)])
    model.ir_version = 8
    onnx.save(model, str(path))


@pytest.fixture
def published_model(tmp_path, monkeypatch):
    """A model file 'published' somewhere, and settings pointing at an empty api/models folder."""
    source = tmp_path / "published" / "model.onnx"
    source.parent.mkdir()
    build_tiny_model(source)
    settings = get_settings()
    monkeypatch.setattr(settings, "model_dir", str(tmp_path / "models"))
    monkeypatch.setattr(settings, "model_url", source.as_uri())
    monkeypatch.setattr(settings, "model_sha256", "")
    detection_model.reset_model()
    yield source
    detection_model.reset_model()


def crop_of(value: int) -> np.ndarray:
    return np.full((224, 224, 3), value, dtype=np.uint8)


def test_model_is_downloaded_at_startup_and_scores_crops(published_model):
    assert not detection_model.model_path().exists()
    assert detection_model.is_placeholder()

    assert detection_model.load_model() is True
    assert detection_model.model_path().exists()  # downloaded into the models folder
    assert not detection_model.is_placeholder()

    black, white = detection_model.score_faces([crop_of(0), crop_of(255)])
    assert black == pytest.approx(0.5, abs=1e-4)  # sigmoid(0)
    assert white == pytest.approx(1 / (1 + np.exp(-1)), abs=1e-4)  # sigmoid(1)
    assert detection_model.score_faces([]) == []


def test_wrong_checksum_is_refused(published_model, monkeypatch):
    monkeypatch.setattr(get_settings(), "model_sha256", hashlib.sha256(b"something else").hexdigest())
    assert detection_model.load_model() is False
    assert detection_model.is_placeholder()
    assert not detection_model.model_path().exists()  # a file that does not match is not kept


def test_right_checksum_is_accepted(published_model, monkeypatch):
    digest = hashlib.sha256(published_model.read_bytes()).hexdigest()
    monkeypatch.setattr(get_settings(), "model_sha256", digest)
    assert detection_model.load_model() is True


def test_plain_http_url_is_refused(published_model, monkeypatch):
    monkeypatch.setattr(get_settings(), "model_url", "http://example.test/model.onnx")
    assert detection_model.load_model() is False


def test_without_a_model_the_demo_scorer_is_used(tmp_path, monkeypatch):
    monkeypatch.setattr(get_settings(), "model_dir", str(tmp_path / "empty"))
    monkeypatch.setattr(get_settings(), "model_url", "")
    detection_model.reset_model()
    assert detection_model.load_model() is False
    assert detection_model.is_placeholder()
    assert len(detection_model.score_faces([crop_of(10)])) == 1


def test_pipeline_uses_the_model_for_score_label_and_explanation(published_model, monkeypatch, tmp_path):
    assert detection_model.load_model() is True
    monkeypatch.setattr("app.detection.pipeline.crop_largest_face", lambda frame: crop_of(255))

    picture = tmp_path / "face.jpg"
    cv2.imwrite(str(picture), np.full((120, 160, 3), 128, dtype=np.uint8))
    result = analyse(picture, "image", threshold_real=0.35, threshold_fake=0.65)

    assert result.score == pytest.approx(0.7311, abs=1e-3)
    assert result.label == "likely_fake"  # 0.73 is above threshold_fake 0.65
    assert result.faces_found == 1 and result.frames_analysed == 1
    assert "A face was found in 1 of 1 frame" in result.explanation
    assert "demo score" not in result.explanation  # a real model was used


def test_thresholds_decide_the_label(published_model, monkeypatch, tmp_path):
    assert detection_model.load_model() is True
    monkeypatch.setattr("app.detection.pipeline.crop_largest_face", lambda frame: crop_of(0))
    picture = tmp_path / "face.jpg"
    cv2.imwrite(str(picture), np.full((120, 160, 3), 128, dtype=np.uint8))

    # The same score of 0.5 lands in a different band depending on the stored thresholds.
    assert analyse(picture, "image", 0.35, 0.65).label == "uncertain"
    assert analyse(picture, "image", 0.20, 0.40).label == "likely_fake"
    assert analyse(picture, "image", 0.60, 0.90).label == "real"

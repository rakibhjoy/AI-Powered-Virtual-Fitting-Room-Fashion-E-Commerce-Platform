import io
import json
from fastapi.testclient import TestClient
from PIL import Image, ImageDraw

from app.main import app

client = TestClient(app)


def _make_studio_garment_png() -> bytes:
    """Create a white-background image with a dark garment rectangle in the center."""
    img = Image.new("RGB", (200, 240), color=(250, 250, 250))
    draw = ImageDraw.Draw(img)
    draw.rectangle([45, 35, 155, 205], fill=(25, 25, 30))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def _make_person_jpg() -> bytes:
    img = Image.new("RGB", (320, 420), color=(180, 170, 160))
    draw = ImageDraw.Draw(img)
    draw.ellipse([125, 30, 195, 100], fill=(210, 180, 155))
    draw.rectangle([95, 110, 225, 310], fill=(90, 95, 105))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


def test_ai_health_endpoint():
    res = client.get("/ai/health/")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert "active_provider" in body
    assert "hardware" in body


def test_garment_process_removes_background_and_returns_anchors():
    raw = _make_studio_garment_png()
    res = client.post(
        "/ai/garment/process/",
        files={"garment_image": ("shirt.png", raw, "image/png")},
        data={"garment_category": "shirts"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "processed"
    assert body["has_transparency"] is True
    assert body["background_removed"] is True
    assert body["transparent_png_base64"].startswith("data:image/png;base64,")
    assert len(body["bbox"]) == 4
    assert "widthScale" in body["anchor_metadata"]


def test_tryon_endpoint_returns_honest_prototype_result():
    person = _make_person_jpg()
    garment = _make_studio_garment_png()
    landmarks = {
        "left_shoulder": {"x": 0.65, "y": 0.28},
        "right_shoulder": {"x": 0.35, "y": 0.28},
        "left_hip": {"x": 0.60, "y": 0.65},
        "right_hip": {"x": 0.40, "y": 0.65},
    }
    res = client.post(
        "/ai/tryon/",
        files={
            "person_image": ("person.jpg", person, "image/jpeg"),
            "garment_image": ("garment.png", garment, "image/png"),
        },
        data={
            "garment_category": "tshirts",
            "landmarks_json": json.dumps(landmarks),
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "completed"
    assert body["provider"] == "opencv_prototype"
    assert body["is_generative_ai"] is False
    assert body["result_image_base64"].startswith("data:image/jpeg;base64,")
    assert "quality_check" in body
    assert "face_preservation_score" in body["quality_check"]

    # Second identical request should hit the session result cache instantly
    res2 = client.post(
        "/ai/tryon/",
        files={
            "person_image": ("person.jpg", person, "image/jpeg"),
            "garment_image": ("garment.png", garment, "image/png"),
        },
        data={
            "garment_category": "tshirts",
            "landmarks_json": json.dumps(landmarks),
        },
    )
    assert res2.status_code == 200
    assert res2.json()["cached"] is True


def test_body_analysis_proportions_and_height_calibration():
    person = _make_person_jpg()
    landmarks = {
        "left_shoulder": {"x": 0.64, "y": 0.28, "z": 0.0},
        "right_shoulder": {"x": 0.36, "y": 0.28, "z": 0.0},
        "left_hip": {"x": 0.60, "y": 0.64, "z": 0.0},
        "right_hip": {"x": 0.40, "y": 0.64, "z": 0.0},
    }
    res = client.post(
        "/ai/body/analyze/",
        files={"person_image": ("person.jpg", person, "image/jpeg")},
        data={"landmarks_json": json.dumps(landmarks), "height_cm": "176"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["calibration_status"] == "height_calibrated_estimate"
    assert body["estimated_measurements_cm"]["height_cm"] == 176.0
    assert body["recommended_size"] in ("XS", "S", "M", "L", "XL")

    # Reusable profile lookup
    prof_res = client.get(f"/ai/body/profile/{body['profile_id']}")
    assert prof_res.status_code == 200
    assert prof_res.json()["profile_id"] == body["profile_id"]


def test_garment_process_rejects_invalid_image():
    res = client.post(
        "/ai/garment/process/",
        files={"garment_image": ("bad.png", b"not-an-image", "image/png")},
    )
    assert res.status_code == 400


def test_async_tryon_job_queue_lifecycle():
    person = _make_person_jpg()
    garment = _make_studio_garment_png()
    enqueue = client.post(
        "/ai/jobs/generate/",
        files={
            "person_image": ("person.jpg", person, "image/jpeg"),
            "garment_image": ("garment.png", garment, "image/png"),
        },
        data={"garment_category": "tshirts"},
    )
    assert enqueue.status_code == 200
    job = enqueue.json()
    job_id = job["job_id"]

    status_res = client.get(f"/ai/jobs/status/{job_id}/")
    assert status_res.status_code == 200
    assert status_res.json()["status"] in ("queued", "generating", "completed")

    # Fetch completed result (TestClient executes background task synchronously on loop)
    res = client.get(f"/ai/jobs/result/{job_id}/")
    assert res.status_code == 200
    assert res.json()["status"] == "completed"


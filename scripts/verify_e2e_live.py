"""
Live End-to-End Integration Verification against running HTTPS Vite + Django + FastAPI.
Tests real catalog products, real transparent garment PNGs, body analysis + height
calibration, Django TryOnSession persistence, multi-outfit switching, quality checks,
and instant session cache hits.
"""

import io
import json
import requests
import urllib3
from PIL import Image, ImageDraw

urllib3.disable_warnings()
BASE = "https://192.168.50.134:5173"


def main() -> None:
    # 1. Fetch 56 real products via HTTPS proxy -> Django
    prod_res = requests.get(f"{BASE}/api/products/", verify=False)
    assert prod_res.status_code == 200, f"Products HTTP {prod_res.status_code}"
    prods = prod_res.json()["results"]
    assert len(prods) == 56, f"Expected 56 products, got {len(prods)}"

    p1 = next(p for p in prods if "tee" in p["slug"])
    p2 = next(p for p in prods if "blazer" in p["slug"])

    # 2. Fetch real garment PNGs served by frontend
    g1_bytes = requests.get(f"{BASE}{p1['garment_asset']['resolved_transparent_image']}", verify=False).content
    g2_bytes = requests.get(f"{BASE}{p2['garment_asset']['resolved_transparent_image']}", verify=False).content
    assert len(g1_bytes) > 5000 and len(g2_bytes) > 5000

    # 3. Create synthetic customer camera capture frame
    img = Image.new("RGB", (480, 640), (195, 190, 185))
    d = ImageDraw.Draw(img)
    d.ellipse([195, 65, 285, 165], fill=(215, 180, 155))
    d.rectangle([150, 180, 330, 440], fill=(80, 85, 95))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    person_bytes = buf.getvalue()

    landmarks = {
        "left_shoulder": {"x": 0.65, "y": 0.28, "z": 0.0},
        "right_shoulder": {"x": 0.35, "y": 0.28, "z": 0.0},
        "left_hip": {"x": 0.60, "y": 0.66, "z": 0.0},
        "right_hip": {"x": 0.40, "y": 0.66, "z": 0.0},
    }

    # 4. Body analysis & calibrated profile via HTTPS proxy -> FastAPI
    prof_res = requests.post(
        f"{BASE}/ai/body/analyze/",
        files={"person_image": ("cam.jpg", person_bytes, "image/jpeg")},
        data={"landmarks_json": json.dumps(landmarks), "height_cm": "178"},
        verify=False,
    )
    assert prof_res.status_code == 200, prof_res.text
    prof = prof_res.json()
    assert prof["calibration_status"] == "height_calibrated_estimate"

    # 5. Persist TryOnSession + body_profile to Django
    sess_res = requests.post(
        f"{BASE}/api/tryon/session/",
        json={"product": p1["id"], "render_mode": "ai_service", "body_profile": prof},
        verify=False,
    )
    assert sess_res.status_code == 201, sess_res.text

    # 6. Generate Outfit 1 (Tee), Outfit 2 (Blazer), and Cached Outfit 1 replay
    r1 = requests.post(
        f"{BASE}/ai/tryon/",
        files={"person_image": ("cam.jpg", person_bytes, "image/jpeg"), "garment_image": ("g1.png", g1_bytes, "image/png")},
        data={"garment_category": "tshirts", "landmarks_json": json.dumps(landmarks), "body_profile_id": prof["profile_id"]},
        verify=False,
    ).json()

    r2 = requests.post(
        f"{BASE}/ai/tryon/",
        files={"person_image": ("cam.jpg", person_bytes, "image/jpeg"), "garment_image": ("g2.png", g2_bytes, "image/png")},
        data={"garment_category": "jackets", "landmarks_json": json.dumps(landmarks), "body_profile_id": prof["profile_id"]},
        verify=False,
    ).json()

    r1_cached = requests.post(
        f"{BASE}/ai/tryon/",
        files={"person_image": ("cam.jpg", person_bytes, "image/jpeg"), "garment_image": ("g1.png", g1_bytes, "image/png")},
        data={"garment_category": "tshirts", "landmarks_json": json.dumps(landmarks), "body_profile_id": prof["profile_id"]},
        verify=False,
    ).json()

    assert r1["status"] == "completed" and r2["status"] == "completed"
    assert r1_cached["cached"] is True

    print(
        f"LIVE E2E PASS:\n"
        f"  - Catalog: 56 real products\n"
        f"  - Body Profile: {prof['profile_id']} ({prof['proportions']['body_shape']}, rec size {prof['recommended_size']})\n"
        f"  - Django Session: {sess_res.json()['session_id']} persisted\n"
        f"  - Outfit 1 ({p1['name']}): identity={r1['quality_check']['face_preservation_score']}, {r1['processing_ms']}ms\n"
        f"  - Outfit 2 ({p2['name']}): identity={r2['quality_check']['face_preservation_score']}, {r2['processing_ms']}ms\n"
        f"  - Outfit 1 Repeat Cache: cached={r1_cached['cached']}, {r1_cached['processing_ms']}ms"
    )


if __name__ == "__main__":
    main()


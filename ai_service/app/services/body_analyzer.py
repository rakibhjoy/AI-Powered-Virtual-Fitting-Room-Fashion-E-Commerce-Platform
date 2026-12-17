"""
AI Body Analysis, Readiness Guidance & Reusable Body Profile Pipeline.

Honesty principle:
- Uncalibrated single-camera landmarks can ONLY measure relative body proportions.
- Physical centimeter estimates are ONLY computed when the user supplies a known
  calibration reference (such as their height in cm), and are explicitly labeled
  as `height_calibrated_estimate` rather than verified tailor measurements.
"""

from __future__ import annotations

import math
from typing import Any, Dict, Optional
import uuid

import cv2
import numpy as np

from app.services.garment_processor import decode_image_bytes

# In-memory reusable session body profile store (Redis-compatible interface)
_BODY_PROFILES: Dict[str, Dict[str, Any]] = {}


def _classify_lighting(bgr: np.ndarray) -> Dict[str, Any]:
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    mean_luma = float(np.mean(gray))
    if mean_luma < 58.0:
        return {"status": "too_dark", "score": round(mean_luma / 255.0, 2), "message": "Lighting is dim — face a brighter light source."}
    if mean_luma > 225.0:
        return {"status": "overexposed", "score": round(mean_luma / 255.0, 2), "message": "Lighting is too bright — reduce harsh backlight."}
    return {"status": "optimal", "score": round(mean_luma / 255.0, 2), "message": "Lighting looks balanced."}


def _classify_body_shape(shoulder_to_hip: float) -> str:
    if shoulder_to_hip >= 1.22:
        return "inverted_triangle"
    if shoulder_to_hip <= 0.88:
        return "pear"
    if 1.06 <= shoulder_to_hip < 1.22:
        return "athletic"
    return "balanced"


def _recommend_size(chest_cm: Optional[float], shoulder_cm: Optional[float]) -> str:
    if chest_cm is None or shoulder_cm is None:
        return "M"
    if chest_cm < 88:
        return "XS"
    if chest_cm < 96:
        return "S"
    if chest_cm < 104:
        return "M"
    if chest_cm < 112:
        return "L"
    return "XL"


def analyze_customer_body(
    person_bytes: bytes,
    landmarks: Optional[Dict[str, Dict[str, float]]] = None,
    height_cm: Optional[float] = None,
) -> Dict[str, Any]:
    pil_img = decode_image_bytes(person_bytes)
    rgb = np.array(pil_img)[:, :, :3]
    bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)

    lighting = _classify_lighting(bgr)

    has_shoulders = bool(landmarks and "left_shoulder" in landmarks and "right_shoulder" in landmarks)
    has_hips = bool(landmarks and "left_hip" in landmarks and "right_hip" in landmarks)

    if not has_shoulders:
        return {
            "profile_id": str(uuid.uuid4()),
            "ready_for_tryon": False,
            "calibration_status": "no_body_detected",
            "guidance": "Stand facing the camera so your shoulders and torso are clearly visible.",
            "checks": {
                "person_visible": False,
                "upper_body_visible": False,
                "full_body_visible": False,
                "front_facing": False,
                "distance_status": "unknown",
                "lighting": lighting,
            },
            "proportions": {},
            "estimated_measurements_cm": None,
            "recommended_size": "M",
        }

    ls = landmarks["left_shoulder"]  # type: ignore[index]
    rs = landmarks["right_shoulder"]  # type: ignore[index]
    lh = landmarks.get("left_hip") if landmarks else None
    rh = landmarks.get("right_hip") if landmarks else None
    le = landmarks.get("left_elbow") if landmarks else None
    lw = landmarks.get("left_wrist") if landmarks else None

    shoulder_w = math.hypot(ls["x"] - rs["x"], ls["y"] - rs["y"])
    hip_w = math.hypot(lh["x"] - rh["x"], lh["y"] - rh["y"]) if (lh and rh) else shoulder_w * 0.82

    shoulder_mid_y = (ls["y"] + rs["y"]) / 2.0
    hip_mid_y = ((lh["y"] + rh["y"]) / 2.0) if (lh and rh) else shoulder_mid_y + shoulder_w * 1.45
    torso_len = max(shoulder_w * 1.05, abs(hip_mid_y - shoulder_mid_y))

    arm_len = (
        math.hypot(ls["x"] - le["x"], ls["y"] - le["y"]) + math.hypot(le["x"] - lw["x"], le["y"] - lw["y"])
        if (le and lw)
        else torso_len * 1.05
    )

    dz = abs((ls.get("z", 0.0) or 0.0) - (rs.get("z", 0.0) or 0.0))
    yaw_deg = round(math.degrees(math.atan2(dz, max(shoulder_w, 0.05))), 1)
    front_facing = yaw_deg <= 24.0

    # Distance guidance based on normalized shoulder width in frame
    if shoulder_w > 0.50:
        distance_status = "too_close"
        dist_msg = "Step back slightly so your torso and arms fit comfortably in the mirror."
    elif shoulder_w < 0.13:
        distance_status = "too_far"
        dist_msg = "Move closer to the camera for sharper garment and face detail."
    else:
        distance_status = "optimal"
        dist_msg = "Great framing — ready for realistic AI try-on."

    full_body_visible = bool(has_hips and hip_mid_y < 0.86)
    shoulder_to_hip_ratio = round(shoulder_w / max(hip_w, 0.04), 2)
    body_shape = _classify_body_shape(shoulder_to_hip_ratio)

    proportions = {
        "body_shape": body_shape,
        "shoulder_width_norm": round(shoulder_w, 3),
        "hip_width_norm": round(hip_w, 3),
        "torso_length_norm": round(torso_len, 3),
        "arm_length_norm": round(arm_len, 3),
        "shoulder_to_hip_ratio": shoulder_to_hip_ratio,
        "torso_to_shoulder_ratio": round(torso_len / max(shoulder_w, 0.04), 2),
        "torso_orientation_deg": yaw_deg,
    }

    # Height-calibrated physical estimates (explicitly labeled as estimates, never fake exact measurements)
    estimated_cm: Optional[Dict[str, float]] = None
    calibration_status = "uncalibrated_proportions_only"
    recommended_size = "M"

    if height_cm and 120.0 <= height_cm <= 230.0:
        calibration_status = "height_calibrated_estimate"
        # Anatomical anthropometric ratios anchored to user's calibrated height
        est_shoulder_cm = round(height_cm * 0.245 * min(1.2, max(0.85, shoulder_to_hip_ratio / 1.08)), 1)
        est_chest_cm = round(est_shoulder_cm * 2.24, 1)
        est_waist_cm = round(est_chest_cm * (0.82 if body_shape in ("athletic", "inverted_triangle") else 0.86), 1)
        est_hip_cm = round(est_chest_cm / max(0.82, min(1.22, shoulder_to_hip_ratio)), 1)
        est_torso_cm = round(height_cm * 0.30, 1)
        est_arm_cm = round(height_cm * 0.34, 1)
        estimated_cm = {
            "height_cm": round(height_cm, 1),
            "shoulder_width_cm": est_shoulder_cm,
            "chest_circumference_cm": est_chest_cm,
            "waist_circumference_cm": est_waist_cm,
            "hip_circumference_cm": est_hip_cm,
            "torso_length_cm": est_torso_cm,
            "arm_length_cm": est_arm_cm,
        }
        recommended_size = _recommend_size(est_chest_cm, est_shoulder_cm)

    ready = has_shoulders and distance_status == "optimal" and front_facing and lighting["status"] != "too_dark"
    guidance = dist_msg
    if not front_facing:
        guidance = "Turn to face the mirror directly for the most accurate fit."
    elif lighting["status"] == "too_dark":
        guidance = lighting["message"]

    profile_id = str(uuid.uuid4())
    profile = {
        "profile_id": profile_id,
        "ready_for_tryon": ready,
        "calibration_status": calibration_status,
        "guidance": guidance,
        "checks": {
            "person_visible": True,
            "upper_body_visible": has_shoulders,
            "full_body_visible": full_body_visible,
            "front_facing": front_facing,
            "distance_status": distance_status,
            "lighting": lighting,
        },
        "proportions": proportions,
        "estimated_measurements_cm": estimated_cm,
        "recommended_size": recommended_size,
    }
    _BODY_PROFILES[profile_id] = profile
    return profile


def get_body_profile(profile_id: str) -> Optional[Dict[str, Any]]:
    return _BODY_PROFILES.get(profile_id)


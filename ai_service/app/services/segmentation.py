"""
Human foreground / torso segmentation & illumination estimation helpers.
"""

from __future__ import annotations

from typing import Dict, Optional, Tuple
import cv2
import numpy as np


def estimate_torso_region(
    img_shape: Tuple[int, int], landmarks: Optional[Dict[str, Dict[str, float]]] = None
) -> Tuple[int, int, int, int]:
    """
    Returns (x, y, w, h) torso bounding box in pixel coordinates from normalized
    MediaPipe landmarks, or a safe centered torso fallback if landmarks are absent.
    """
    h, w = img_shape[:2]
    if landmarks and all(k in landmarks for k in ("left_shoulder", "right_shoulder", "left_hip", "right_hip")):
        ls = landmarks["left_shoulder"]
        rs = landmarks["right_shoulder"]
        lh = landmarks["left_hip"]
        rh = landmarks["right_hip"]

        xs = [ls["x"] * w, rs["x"] * w, lh["x"] * w, rh["x"] * w]
        ys = [ls["y"] * h, rs["y"] * h, lh["y"] * h, rh["y"] * h]

        shoulder_w = max(40.0, abs(ls["x"] - rs["x"]) * w)
        torso_h = max(60.0, (max(ys) - min(ys)))

        cx = sum(xs) / 4.0
        top_y = min(ys) - torso_h * 0.18
        box_w = shoulder_w * 1.65
        box_h = torso_h * 1.42

        x0 = max(0, int(cx - box_w / 2))
        y0 = max(0, int(top_y))
        bw = min(w - x0, int(box_w))
        bh = min(h - y0, int(box_h))
        return x0, y0, max(16, bw), max(16, bh)

    # Centered torso fallback
    bw = int(w * 0.44)
    bh = int(h * 0.46)
    x0 = (w - bw) // 2
    y0 = int(h * 0.24)
    return x0, y0, bw, bh


def match_local_illumination(person_bgr: np.ndarray, garment_bgr: np.ndarray, region: Tuple[int, int, int, int]) -> np.ndarray:
    """
    Gently adapts garment brightness/contrast to match the ambient lighting of the
    person's torso region without washing out garment color.
    """
    x, y, bw, bh = region
    roi = person_bgr[y : y + bh, x : x + bw]
    if roi.size == 0:
        return garment_bgr

    roi_luma = float(np.mean(cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)))
    garment_luma = float(np.mean(cv2.cvtColor(garment_bgr, cv2.COLOR_BGR2GRAY)))
    if garment_luma < 1.0:
        return garment_bgr

    # Bounded subtle lighting adaptation (0.85 to 1.15)
    gain = float(np.clip((roi_luma / 135.0) * 0.35 + 0.65, 0.82, 1.15))
    adjusted = np.clip(garment_bgr.astype(np.float32) * gain, 0, 255).astype(np.uint8)
    return adjusted


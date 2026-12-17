"""
Post-Generation Identity & Garment Quality Check.

Evaluates every generated try-on output against the original customer image and
target garment image to verify:
1. Face / identity region preservation (top head ROI similarity).
2. Garment color fidelity (HSV color histogram correlation in torso ROI).
3. Overall pass/warn flag.
"""

from __future__ import annotations

from typing import Dict
import cv2
import numpy as np

from app.services.garment_processor import decode_image_bytes


def evaluate_tryon_quality(
    original_person_bytes: bytes,
    garment_bytes: bytes,
    generated_image_bytes: bytes,
) -> Dict[str, float | bool]:
    try:
        orig_rgb = np.array(decode_image_bytes(original_person_bytes))[:, :, :3]
        gen_rgb = np.array(decode_image_bytes(generated_image_bytes))[:, :, :3]
        garm_rgba = np.array(decode_image_bytes(garment_bytes))

        # Resize generated to match original for fair comparison
        h, w = orig_rgb.shape[:2]
        gen_resized = cv2.resize(gen_rgb, (w, h), interpolation=cv2.INTER_AREA)

        # 1. Face / head region preservation (top 26% center band)
        face_y1 = max(10, int(h * 0.26))
        face_x0 = int(w * 0.28)
        face_x1 = max(face_x0 + 10, int(w * 0.72))
        orig_face = orig_rgb[0:face_y1, face_x0:face_x1].astype(np.float32)
        gen_face = gen_resized[0:face_y1, face_x0:face_x1].astype(np.float32)
        mae = float(np.mean(np.abs(orig_face - gen_face))) / 255.0
        face_preservation_score = round(max(0.0, min(1.0, 1.0 - mae * 2.2)), 3)

        # 2. Garment color fidelity in torso region (center 28%..72% vertically)
        torso_gen = gen_resized[int(h * 0.28) : int(h * 0.72), int(w * 0.25) : int(w * 0.75)]
        torso_hsv = cv2.cvtColor(torso_gen, cv2.COLOR_RGB2HSV)
        garm_hsv = cv2.cvtColor(garm_rgba[:, :, :3], cv2.COLOR_RGB2HSV)
        garm_mask = (garm_rgba[:, :, 3] > 30).astype(np.uint8) * 255

        h_torso = cv2.calcHist([torso_hsv], [0, 1], None, [18, 16], [0, 180, 0, 256])
        h_garm = cv2.calcHist([garm_hsv], [0, 1], garm_mask, [18, 16], [0, 180, 0, 256])
        cv2.normalize(h_torso, h_torso, 0, 1, cv2.NORM_MINMAX)
        cv2.normalize(h_garm, h_garm, 0, 1, cv2.NORM_MINMAX)
        corr = float(cv2.compareHist(h_torso, h_garm, cv2.HISTCMP_CORREL))
        garment_color_fidelity = round(max(0.0, min(1.0, (corr + 1.0) / 2.0)), 3)

        overall_pass = face_preservation_score >= 0.72 and garment_color_fidelity >= 0.45
        return {
            "face_preservation_score": face_preservation_score,
            "garment_color_fidelity": garment_color_fidelity,
            "overall_quality_pass": overall_pass,
        }
    except Exception:
        return {
            "face_preservation_score": 0.0,
            "garment_color_fidelity": 0.0,
            "overall_quality_pass": False,
        }


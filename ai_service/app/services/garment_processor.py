"""
Garment preprocessing & background removal using OpenCV + Pillow.

Prepares uploaded product photos into clean transparent PNG garment assets
with bounding-box cropping and normalized body-landmark anchor metadata.
"""

from __future__ import annotations

import base64
import io
from typing import Dict, List, Tuple

import cv2
import numpy as np
from PIL import Image


def decode_image_bytes(raw_bytes: bytes) -> Image.Image:
    try:
        img = Image.open(io.BytesIO(raw_bytes))
        img.load()
        return img.convert("RGBA")
    except Exception as exc:
        raise ValueError(f"Invalid image file: {exc}") from exc


def _remove_background_grabcut(rgba: np.ndarray) -> Tuple[np.ndarray, bool]:
    """
    If the image already has meaningful transparency (>5% transparent pixels),
    preserve its alpha channel. Otherwise, run OpenCV GrabCut seeded from border
    margins to segment the garment foreground cleanly.
    """
    alpha = rgba[:, :, 3]
    transparent_ratio = float(np.mean(alpha < 245))
    if transparent_ratio > 0.05:
        return rgba, False

    h, w = rgba.shape[:2]
    bgr = cv2.cvtColor(rgba[:, :, :3], cv2.COLOR_RGB2BGR)

    # First check if background is uniform near corners (studio product shot)
    corners = np.array([bgr[0, 0], bgr[0, w - 1], bgr[h - 1, 0], bgr[h - 1, w - 1]], dtype=np.float32)
    bg_color = np.median(corners, axis=0)
    dist = np.linalg.norm(bgr.astype(np.float32) - bg_color, axis=2)

    if float(np.mean(dist < 28.0)) > 0.12:
        fg_mask = (dist >= 28.0).astype(np.uint8) * 255
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
        fg_mask = cv2.morphologyEx(fg_mask, cv2.MORPH_CLOSE, kernel, iterations=2)
        fg_mask = cv2.GaussianBlur(fg_mask, (3, 3), 0)
        out = rgba.copy()
        out[:, :, 3] = fg_mask
        return out, True

    # Fallback: OpenCV GrabCut for non-uniform backgrounds
    mask = np.zeros((h, w), np.uint8)
    margin_x = max(2, int(w * 0.06))
    margin_y = max(2, int(h * 0.06))
    rect = (margin_x, margin_y, max(1, w - 2 * margin_x), max(1, h - 2 * margin_y))
    bgd_model = np.zeros((1, 65), np.float64)
    fgd_model = np.zeros((1, 65), np.float64)

    try:
        cv2.grabCut(bgr, mask, rect, bgd_model, fgd_model, 3, cv2.GC_INIT_WITH_RECT)
        fg_mask = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
        fg_mask = cv2.GaussianBlur(fg_mask, (3, 3), 0)
    except cv2.error:
        fg_mask = np.full((h, w), 255, dtype=np.uint8)

    out = rgba.copy()
    out[:, :, 3] = fg_mask
    return out, True


def process_garment_image(raw_bytes: bytes, garment_category: str = "tshirts") -> Dict:
    pil_img = decode_image_bytes(raw_bytes)
    rgba = np.array(pil_img)

    segmented, bg_removed = _remove_background_grabcut(rgba)
    alpha = segmented[:, :, 3]

    ys, xs = np.where(alpha > 20)
    if len(xs) > 0 and len(ys) > 0:
        x0, x1 = int(xs.min()), int(xs.max())
        y0, y1 = int(ys.min()), int(ys.max())
        pad = 12
        x0 = max(0, x0 - pad)
        y0 = max(0, y0 - pad)
        x1 = min(segmented.shape[1] - 1, x1 + pad)
        y1 = min(segmented.shape[0] - 1, y1 + pad)
        cropped = segmented[y0 : y1 + 1, x0 : x1 + 1]
        bbox: List[int] = [x0, y0, x1 - x0 + 1, y1 - y0 + 1]
    else:
        cropped = segmented
        bbox = [0, 0, segmented.shape[1], segmented.shape[0]]

    out_pil = Image.fromarray(cropped, mode="RGBA")
    buf = io.BytesIO()
    out_pil.save(buf, format="PNG")
    b64_png = base64.b64encode(buf.getvalue()).decode("ascii")

    # Category-specific default anchor scaling for MediaPipe torso/hip landmarks
    preset_anchors = {
        "tshirts": {"widthScale": 1.62, "heightScale": 1.38, "yOffsetRatio": -0.15},
        "shirts": {"widthScale": 1.72, "heightScale": 1.46, "yOffsetRatio": -0.16},
        "jackets": {"widthScale": 1.82, "heightScale": 1.50, "yOffsetRatio": -0.18},
        "hoodies": {"widthScale": 1.80, "heightScale": 1.48, "yOffsetRatio": -0.22},
        "dresses": {"widthScale": 1.65, "heightScale": 2.05, "yOffsetRatio": -0.14},
        "trousers": {"widthScale": 1.75, "heightScale": 2.15, "yOffsetRatio": -0.08},
    }
    anchors = preset_anchors.get(garment_category, preset_anchors["tshirts"])

    return {
        "status": "processed",
        "width": out_pil.width,
        "height": out_pil.height,
        "has_transparency": True,
        "background_removed": bg_removed,
        "bbox": bbox,
        "anchor_metadata": anchors,
        "transparent_png_base64": f"data:image/png;base64,{b64_png}",
    }


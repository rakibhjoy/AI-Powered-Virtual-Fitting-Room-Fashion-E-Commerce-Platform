"""
Modular Virtual Try-On Inference Engine.

Cleanly separates:
1. OpenCVWarpPrototypeProvider: Local computer-vision geometric perspective warp +
   ambient lighting blend. Explicitly marked as a CV prototype (is_generative_ai=False).
2. ExternalDiffusionVTONProvider: Pluggable HTTP adapter for real generative AI VTON
   models (e.g., IDM-VTON, CatVTON, FASHN, Replicate, or self-hosted PyTorch GPU server).
"""

from __future__ import annotations

from abc import ABC, abstractmethod
import base64
import io
import math
import time
from typing import Any, Dict, Optional

import cv2
import httpx
import numpy as np
from PIL import Image

from app.config import Settings
from app.services.garment_processor import decode_image_bytes, _remove_background_grabcut
from app.services.segmentation import estimate_torso_region, match_local_illumination


class BaseTryOnProvider(ABC):
    provider_name: str
    engine_type: str
    is_generative_ai: bool
    disclaimer: str

    @abstractmethod
    async def run_tryon(
        self,
        person_bytes: bytes,
        garment_bytes: bytes,
        garment_category: str,
        landmarks: Optional[Dict[str, Dict[str, float]]] = None,
    ) -> Dict[str, Any]:
        raise NotImplementedError


class OpenCVWarpPrototypeProvider(BaseTryOnProvider):
    provider_name = "opencv_prototype"
    engine_type = "cv_perspective_warp_prototype"
    is_generative_ai = False
    disclaimer = (
        "CV Warp Prototype: Uses landmark-aligned perspective warping and ambient lighting blending. "
        "Configure EXTERNAL_VTON_API_URL for full generative diffusion fabric draping and occlusion."
    )

    async def run_tryon(
        self,
        person_bytes: bytes,
        garment_bytes: bytes,
        garment_category: str,
        landmarks: Optional[Dict[str, Dict[str, float]]] = None,
    ) -> Dict[str, Any]:
        t0 = time.perf_counter()

        person_rgba = np.array(decode_image_bytes(person_bytes))
        person_bgr = cv2.cvtColor(person_rgba[:, :, :3], cv2.COLOR_RGB2BGR)
        ph, pw = person_bgr.shape[:2]

        garment_rgba_raw = np.array(decode_image_bytes(garment_bytes))
        garment_rgba, _ = _remove_background_grabcut(garment_rgba_raw)
        gh, gw = garment_rgba.shape[:2]

        # Compute target quadrilateral from pose landmarks (or centered torso fallback)
        x, y, bw, bh = estimate_torso_region((ph, pw), landmarks)
        if garment_category == "dresses":
            bh = min(ph - y, int(bh * 1.45))
        elif garment_category == "trousers":
            y = min(ph - 40, y + int(bh * 0.65))
            bh = min(ph - y, int(bh * 1.35))

        angle_rad = 0.0
        if landmarks and "left_shoulder" in landmarks and "right_shoulder" in landmarks:
            ls = landmarks["left_shoulder"]
            rs = landmarks["right_shoulder"]
            dx = (ls["x"] - rs["x"]) * pw
            dy = (ls["y"] - rs["y"]) * ph
            if abs(dx) > 1e-3:
                angle_rad = math.atan2(dy, dx)
                # Normalize angle to [-pi/4, pi/4]
                if angle_rad > math.pi / 2:
                    angle_rad -= math.pi
                elif angle_rad < -math.pi / 2:
                    angle_rad += math.pi
                angle_rad = max(-0.55, min(0.55, angle_rad))

        cx = x + bw / 2.0
        cy = y + bh / 2.0

        def _rot(px_off: float, py_off: float) -> list[float]:
            ca, sa = math.cos(angle_rad), math.sin(angle_rad)
            return [cx + px_off * ca - py_off * sa, cy + px_off * sa + py_off * ca]

        src_pts = np.array([[0, 0], [gw - 1, 0], [gw - 1, gh - 1], [0, gh - 1]], dtype=np.float32)
        dst_pts = np.array(
            [
                _rot(-bw / 2.0, -bh / 2.0),
                _rot(bw / 2.0, -bh / 2.0),
                _rot(bw / 2.0, bh / 2.0),
                _rot(-bw / 2.0, bh / 2.0),
            ],
            dtype=np.float32,
        )

        # Warp garment RGBA into person image frame
        matrix = cv2.getPerspectiveTransform(src_pts, dst_pts)
        garment_bgr = cv2.cvtColor(garment_rgba[:, :, :3], cv2.COLOR_RGB2BGR)
        garment_bgr = match_local_illumination(person_bgr, garment_bgr, (x, y, bw, bh))
        garment_bgra = np.dstack([garment_bgr, garment_rgba[:, :, 3]])

        warped = cv2.warpPerspective(
            garment_bgra, matrix, (pw, ph), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0)
        )

        # Preserve skin regions (face, neck, foreground hands) in YCrCb space so they stay above the garment
        ycrcb = cv2.cvtColor(person_bgr, cv2.COLOR_BGR2YCrCb)
        skin_mask = cv2.inRange(ycrcb, np.array([40, 133, 77], dtype=np.uint8), np.array([255, 173, 127], dtype=np.uint8))
        skin_mask = cv2.GaussianBlur(skin_mask, (7, 7), 0).astype(np.float32) / 255.0

        # Feathered alpha composite onto person frame with skin preservation
        alpha_f = cv2.GaussianBlur(warped[:, :, 3], (5, 5), 0).astype(np.float32) / 255.0
        alpha_f = np.clip(alpha_f * (1.0 - skin_mask * 0.85), 0.0, 1.0)
        alpha_3 = np.repeat(alpha_f[:, :, None], 3, axis=2)
        composite_bgr = (warped[:, :, :3].astype(np.float32) * alpha_3 + person_bgr.astype(np.float32) * (1.0 - alpha_3)).astype(
            np.uint8
        )

        composite_rgb = cv2.cvtColor(composite_bgr, cv2.COLOR_BGR2RGB)
        out_pil = Image.fromarray(composite_rgb)
        buf = io.BytesIO()
        out_pil.save(buf, format="JPEG", quality=90)
        b64_img = base64.b64encode(buf.getvalue()).decode("ascii")

        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        return {
            "status": "completed",
            "provider": self.provider_name,
            "engine_type": self.engine_type,
            "is_generative_ai": self.is_generative_ai,
            "disclaimer": self.disclaimer,
            "processing_ms": elapsed_ms,
            "result_image_base64": f"data:image/jpeg;base64,{b64_img}",
            "metadata": {
                "target_region": [x, y, bw, bh],
                "shoulder_angle_deg": round(math.degrees(angle_rad), 2),
                "garment_category": garment_category,
            },
        }


class ExternalDiffusionVTONProvider(BaseTryOnProvider):
    provider_name = "external_vton"
    engine_type = "generative_diffusion_vton"
    is_generative_ai = True
    disclaimer = "Generated via configured external AI Virtual Try-On inference server."

    def __init__(self, api_url: str, api_key: str, timeout: int = 45):
        self.api_url = api_url
        self.api_key = api_key
        self.timeout = timeout

    async def run_tryon(
        self,
        person_bytes: bytes,
        garment_bytes: bytes,
        garment_category: str,
        landmarks: Optional[Dict[str, Dict[str, float]]] = None,
    ) -> Dict[str, Any]:
        if not self.api_url:
            raise RuntimeError("EXTERNAL_VTON_API_URL is not configured.")

        t0 = time.perf_counter()
        headers = {}
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"

        payload = {
            "person_image_base64": base64.b64encode(person_bytes).decode("ascii"),
            "garment_image_base64": base64.b64encode(garment_bytes).decode("ascii"),
            "garment_category": garment_category,
            "landmarks": landmarks or {},
        }

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            resp = await client.post(self.api_url, json=payload, headers=headers)
            resp.raise_for_status()
            data = resp.json()

        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        result_b64 = data.get("result_image_base64") or data.get("output_image")
        if not result_b64:
            raise RuntimeError("External VTON API did not return 'result_image_base64'.")

        if not result_b64.startswith("data:image/"):
            result_b64 = f"data:image/png;base64,{result_b64}"

        return {
            "status": "completed",
            "provider": self.provider_name,
            "engine_type": self.engine_type,
            "is_generative_ai": True,
            "disclaimer": self.disclaimer,
            "processing_ms": elapsed_ms,
            "result_image_base64": result_b64,
            "metadata": {"garment_category": garment_category},
        }


class FashnAIVTONProvider(BaseTryOnProvider):
    """
    Production adapter for FASHN AI Virtual Try-On API (https://api.fashn.ai/v1/run),
    the generative diffusion engine used by leading Shopify Virtual Try-On apps.
    """

    provider_name = "fashn_ai"
    engine_type = "generative_diffusion_vton"
    is_generative_ai = True
    disclaimer = "Generated photorealistically via FASHN AI Virtual Try-On."

    def __init__(self, api_key: str, timeout: int = 60):
        self.api_key = api_key
        self.timeout = timeout

    @staticmethod
    def _map_category(garment_category: str) -> str:
        if garment_category in ("trousers",):
            return "bottoms"
        if garment_category in ("dresses",):
            return "one-pieces"
        return "tops"

    async def run_tryon(
        self,
        person_bytes: bytes,
        garment_bytes: bytes,
        garment_category: str,
        landmarks: Optional[Dict[str, Dict[str, float]]] = None,
    ) -> Dict[str, Any]:
        import asyncio

        t0 = time.perf_counter()
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model_image": f"data:image/jpeg;base64,{base64.b64encode(person_bytes).decode('ascii')}",
            "garment_image": f"data:image/png;base64,{base64.b64encode(garment_bytes).decode('ascii')}",
            "category": self._map_category(garment_category),
            "mode": "balanced",
        }

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            run_res = await client.post("https://api.fashn.ai/v1/run", json=payload, headers=headers)
            run_res.raise_for_status()
            pred_id = run_res.json().get("id")
            if not pred_id:
                raise RuntimeError("FASHN API did not return a prediction id.")

            output_url = None
            for _ in range(40):
                await asyncio.sleep(1.5)
                st_res = await client.get(f"https://api.fashn.ai/v1/status/{pred_id}", headers=headers)
                st_res.raise_for_status()
                st_data = st_res.json()
                status_val = st_data.get("status")
                if status_val == "completed":
                    outputs = st_data.get("output") or []
                    output_url = outputs[0] if isinstance(outputs, list) and outputs else outputs
                    break
                if status_val in ("failed", "canceled"):
                    raise RuntimeError(f"FASHN inference failed: {st_data.get('error')}")

            if not output_url:
                raise RuntimeError("FASHN AI try-on timed out.")

            img_res = await client.get(output_url)
            img_res.raise_for_status()
            result_b64 = f"data:image/png;base64,{base64.b64encode(img_res.content).decode('ascii')}"

        return {
            "status": "completed",
            "provider": self.provider_name,
            "engine_type": self.engine_type,
            "is_generative_ai": True,
            "disclaimer": self.disclaimer,
            "processing_ms": round((time.perf_counter() - t0) * 1000.0, 2),
            "result_image_base64": result_b64,
            "metadata": {"garment_category": garment_category},
        }


class ReplicateIDMVTONProvider(BaseTryOnProvider):
    """
    Production adapter for Replicate IDM-VTON (cuuupid/idm-vton) diffusion model.
    """

    provider_name = "replicate_idm_vton"
    engine_type = "generative_diffusion_vton"
    is_generative_ai = True
    disclaimer = "Generated photorealistically via Replicate IDM-VTON."

    def __init__(self, api_token: str, timeout: int = 60):
        self.api_token = api_token
        self.timeout = timeout

    @staticmethod
    def _map_category(garment_category: str) -> str:
        if garment_category == "trousers":
            return "lower_body"
        if garment_category == "dresses":
            return "dresses"
        return "upper_body"

    async def run_tryon(
        self,
        person_bytes: bytes,
        garment_bytes: bytes,
        garment_category: str,
        landmarks: Optional[Dict[str, Dict[str, float]]] = None,
    ) -> Dict[str, Any]:
        import asyncio

        t0 = time.perf_counter()
        headers = {
            "Authorization": f"Bearer {self.api_token}",
            "Content-Type": "application/json",
        }
        payload = {
            "version": "c871bb9b046607b680449ecbae55fd8c6d945e0a1948644bf2361b3d021d3ff4",
            "input": {
                "human_img": f"data:image/jpeg;base64,{base64.b64encode(person_bytes).decode('ascii')}",
                "garm_img": f"data:image/png;base64,{base64.b64encode(garment_bytes).decode('ascii')}",
                "garment_des": f"luxury tailored {garment_category}",
                "category": self._map_category(garment_category),
            },
        }

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            pred = await client.post("https://api.replicate.com/v1/predictions", json=payload, headers=headers)
            pred.raise_for_status()
            poll_url = pred.json().get("urls", {}).get("get")
            if not poll_url:
                raise RuntimeError("Replicate did not return a prediction poll URL.")

            output_url = None
            for _ in range(45):
                await asyncio.sleep(1.5)
                st = await client.get(poll_url, headers=headers)
                st.raise_for_status()
                st_data = st.json()
                if st_data.get("status") == "succeeded":
                    out = st_data.get("output")
                    output_url = out[0] if isinstance(out, list) else out
                    break
                if st_data.get("status") in ("failed", "canceled"):
                    raise RuntimeError(f"Replicate IDM-VTON failed: {st_data.get('error')}")

            if not output_url:
                raise RuntimeError("Replicate IDM-VTON timed out.")

            img_res = await client.get(output_url)
            img_res.raise_for_status()
            result_b64 = f"data:image/png;base64,{base64.b64encode(img_res.content).decode('ascii')}"

        return {
            "status": "completed",
            "provider": self.provider_name,
            "engine_type": self.engine_type,
            "is_generative_ai": True,
            "disclaimer": self.disclaimer,
            "processing_ms": round((time.perf_counter() - t0) * 1000.0, 2),
            "result_image_base64": result_b64,
            "metadata": {"garment_category": garment_category},
        }


def get_tryon_provider(settings: Settings) -> BaseTryOnProvider:
    pref = settings.ai_tryon_provider.lower().strip()
    if pref in ("auto", "fashn") and settings.fashn_api_key:
        return FashnAIVTONProvider(api_key=settings.fashn_api_key, timeout=settings.external_vton_timeout_seconds)
    if pref in ("auto", "replicate_idm_vton") and settings.replicate_api_token:
        return ReplicateIDMVTONProvider(api_token=settings.replicate_api_token, timeout=settings.external_vton_timeout_seconds)
    if pref in ("auto", "external_vton") and settings.external_vton_api_url:
        return ExternalDiffusionVTONProvider(
            api_url=settings.external_vton_api_url,
            api_key=settings.external_vton_api_key,
            timeout=settings.external_vton_timeout_seconds,
        )
    return OpenCVWarpPrototypeProvider()


from __future__ import annotations

import base64
import hashlib
import json
from typing import Any, Dict, Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from app.config import detect_hardware_acceleration, get_settings
from app.schemas import BodyAnalyzeResponse, GarmentProcessResponse, HealthResponse, TryOnResponse
from app.services.body_analyzer import analyze_customer_body, get_body_profile
from app.services.garment_processor import process_garment_image
from app.services.job_manager import job_manager
from app.services.quality_checker import evaluate_tryon_quality
from app.services.tryon_engine import get_tryon_provider

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "Dedicated AI & Computer Vision microservice for body analysis, garment segmentation, "
        "identity/garment quality checking, and modular generative virtual try-on inference."
    ),
)

origins = [o.strip() for o in settings.cors_allowed_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Session result cache (Redis-ready key-value cache for instant repeat outfit switching)
_TRYON_CACHE: Dict[str, Dict[str, Any]] = {}
_MAX_CACHE_ENTRIES = 64


async def _read_validated_upload(upload: UploadFile) -> bytes:
    content = await upload.read()
    if not content:
        raise HTTPException(status_code=400, detail=f"File '{upload.filename}' is empty.")
    if len(content) > settings.max_upload_bytes:
        raise HTTPException(status_code=413, detail="Uploaded file exceeds 10 MB limit.")
    return content


@app.get("/ai/health/", response_model=HealthResponse)
async def health_check():
    provider = get_tryon_provider(settings)
    is_gen_ready = bool(
        settings.fashn_api_key or settings.replicate_api_token or settings.external_vton_api_url
    )
    return HealthResponse(
        status="ok",
        service=settings.app_name,
        version=settings.app_version,
        active_provider=provider.provider_name,
        external_vton_configured=is_gen_ready,
        is_generative_ai_ready=provider.is_generative_ai,
        hardware=detect_hardware_acceleration(),
    )


@app.post("/ai/body/analyze/", response_model=BodyAnalyzeResponse)
async def analyze_body_endpoint(
    person_image: UploadFile = File(...),
    landmarks_json: Optional[str] = Form(None),
    height_cm: Optional[float] = Form(None),
):
    person_bytes = await _read_validated_upload(person_image)
    landmarks = None
    if landmarks_json:
        try:
            landmarks = json.loads(landmarks_json)
        except json.JSONDecodeError as exc:
            raise HTTPException(status_code=400, detail="Invalid landmarks_json payload.") from exc

    try:
        profile = analyze_customer_body(person_bytes, landmarks=landmarks, height_cm=height_cm)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return BodyAnalyzeResponse(**profile)


@app.get("/ai/body/profile/{profile_id}", response_model=BodyAnalyzeResponse)
async def fetch_body_profile(profile_id: str):
    profile = get_body_profile(profile_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Body profile not found.")
    return BodyAnalyzeResponse(**profile)


@app.post("/ai/garment/process/", response_model=GarmentProcessResponse)
async def process_garment(
    garment_image: UploadFile = File(...),
    garment_category: str = Form("tshirts"),
):
    raw_bytes = await _read_validated_upload(garment_image)
    try:
        result = process_garment_image(raw_bytes, garment_category=garment_category)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return GarmentProcessResponse(**result)


@app.post("/ai/tryon/", response_model=TryOnResponse)
async def run_virtual_tryon(
    person_image: UploadFile = File(...),
    garment_image: UploadFile = File(...),
    garment_category: str = Form("tshirts"),
    landmarks_json: Optional[str] = Form(None),
    body_profile_id: Optional[str] = Form(None),
):
    person_bytes = await _read_validated_upload(person_image)
    garment_bytes = await _read_validated_upload(garment_image)

    landmarks = None
    if landmarks_json:
        try:
            landmarks = json.loads(landmarks_json)
        except json.JSONDecodeError as exc:
            raise HTTPException(status_code=400, detail="Invalid landmarks_json payload.") from exc

    provider = get_tryon_provider(settings)

    # Check session result cache for instant outfit switching
    cache_key = hashlib.sha256(
        person_bytes + garment_bytes + f"{garment_category}:{provider.provider_name}".encode("utf-8")
    ).hexdigest()
    if cache_key in _TRYON_CACHE:
        cached_resp = dict(_TRYON_CACHE[cache_key])
        cached_resp["cached"] = True
        cached_resp["processing_ms"] = 1.0
        return TryOnResponse(**cached_resp)

    try:
        result = await provider.run_tryon(
            person_bytes=person_bytes,
            garment_bytes=garment_bytes,
            garment_category=garment_category,
            landmarks=landmarks,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Try-on processing failed: {exc}") from exc

    # Run automated Identity & Garment Quality Check
    b64_data = result["result_image_base64"]
    raw_gen = base64.b64decode(b64_data.split(",", 1)[1] if "," in b64_data else b64_data)
    quality = evaluate_tryon_quality(person_bytes, garment_bytes, raw_gen)
    result["quality_check"] = quality
    result["cached"] = False
    if body_profile_id:
        result.setdefault("metadata", {})["body_profile_id"] = body_profile_id

    if len(_TRYON_CACHE) >= _MAX_CACHE_ENTRIES:
        _TRYON_CACHE.pop(next(iter(_TRYON_CACHE)))
    _TRYON_CACHE[cache_key] = result

    return TryOnResponse(**result)


@app.post("/ai/jobs/generate/")
async def enqueue_tryon_job(
    person_image: UploadFile = File(...),
    garment_image: UploadFile = File(...),
    garment_category: str = Form("tshirts"),
    landmarks_json: Optional[str] = Form(None),
    body_profile_id: Optional[str] = Form(None),
):
    person_bytes = await _read_validated_upload(person_image)
    garment_bytes = await _read_validated_upload(garment_image)
    landmarks = None
    if landmarks_json:
        try:
            landmarks = json.loads(landmarks_json)
        except json.JSONDecodeError as exc:
            raise HTTPException(status_code=400, detail="Invalid landmarks_json payload.") from exc

    return job_manager.create_job(
        settings=settings,
        person_bytes=person_bytes,
        garment_bytes=garment_bytes,
        garment_category=garment_category,
        landmarks=landmarks,
        body_profile_id=body_profile_id,
    )


@app.get("/ai/jobs/status/{job_id}/")
async def get_tryon_job_status(job_id: str):
    status_obj = job_manager.get_status(job_id)
    if not status_obj:
        raise HTTPException(status_code=404, detail="Job not found or expired.")
    return status_obj


@app.get("/ai/jobs/result/{job_id}/", response_model=TryOnResponse)
async def get_tryon_job_result(job_id: str):
    status_obj = job_manager.get_status(job_id)
    if not status_obj:
        raise HTTPException(status_code=404, detail="Job not found or expired.")
    if status_obj["status"] == "failed":
        raise HTTPException(status_code=502, detail=status_obj["error"] or "Generation failed.")
    result = job_manager.get_result(job_id)
    if not result:
        raise HTTPException(status_code=202, detail=f"Job still processing: {status_obj['stage']}")
    return TryOnResponse(**result)


@app.websocket("/ai/ws/tryon")
async def websocket_tryon_stream(websocket: WebSocket):
    await websocket.accept()
    provider = get_tryon_provider(settings)
    try:
        while True:
            payload = await websocket.receive_json()
            person_b64 = payload.get("person_image_base64", "")
            garment_b64 = payload.get("garment_image_base64", "")
            garment_category = payload.get("garment_category", "tshirts")
            landmarks = payload.get("landmarks")

            if "," in person_b64:
                person_b64 = person_b64.split(",", 1)[1]
            if "," in garment_b64:
                garment_b64 = garment_b64.split(",", 1)[1]

            person_bytes = base64.b64decode(person_b64)
            garment_bytes = base64.b64decode(garment_b64)

            result = await provider.run_tryon(
                person_bytes=person_bytes,
                garment_bytes=garment_bytes,
                garment_category=garment_category,
                landmarks=landmarks,
            )
            await websocket.send_json(result)
    except WebSocketDisconnect:
        return
    except Exception as exc:
        await websocket.send_json({"status": "error", "detail": str(exc)})
        await websocket.close()

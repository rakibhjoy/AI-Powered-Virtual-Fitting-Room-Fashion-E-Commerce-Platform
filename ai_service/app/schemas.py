from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    active_provider: str
    external_vton_configured: bool
    is_generative_ai_ready: bool
    hardware: Dict[str, Any]


class GarmentProcessResponse(BaseModel):
    status: str
    width: int
    height: int
    has_transparency: bool
    background_removed: bool
    bbox: List[int] = Field(description="[x, y, w, h] bounding box of segmented garment")
    anchor_metadata: Dict[str, float]
    transparent_png_base64: str


class BodyAnalyzeResponse(BaseModel):
    profile_id: str
    ready_for_tryon: bool
    calibration_status: str
    guidance: str
    checks: Dict[str, Any]
    proportions: Dict[str, Any]
    estimated_measurements_cm: Optional[Dict[str, float]] = None
    recommended_size: str


class TryOnResponse(BaseModel):
    status: str
    provider: str
    engine_type: str
    is_generative_ai: bool
    cached: bool = False
    disclaimer: str
    processing_ms: float
    result_image_base64: str
    quality_check: Dict[str, Any] = Field(default_factory=dict)
    metadata: Dict[str, Any] = Field(default_factory=dict)

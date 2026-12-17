from functools import lru_cache
import os
import cv2
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "ATELIER V — AI Virtual Try-On & CV Service"
    app_version: str = "1.0.0"
    ai_tryon_provider: str = os.getenv("AI_TRYON_PROVIDER", "opencv_prototype")
    cors_allowed_origins: str = os.getenv(
        "CORS_ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173,http://localhost:8000"
    )
    external_vton_api_url: str = os.getenv("EXTERNAL_VTON_API_URL", "")
    external_vton_api_key: str = os.getenv("EXTERNAL_VTON_API_KEY", "")
    fashn_api_key: str = os.getenv("FASHN_API_KEY", "")
    replicate_api_token: str = os.getenv("REPLICATE_API_TOKEN", "")
    external_vton_timeout_seconds: int = int(os.getenv("EXTERNAL_VTON_TIMEOUT_SECONDS", "60"))
    max_upload_bytes: int = 10 * 1024 * 1024  # 10 MB

    class Config:
        env_file = ".env"
        extra = "ignore"


def detect_hardware_acceleration() -> dict:
    cuda_devices = 0
    try:
        if hasattr(cv2, "cuda"):
            cuda_devices = int(cv2.cuda.getCudaEnabledDeviceCount())
    except Exception:
        cuda_devices = 0

    opencl_available = False
    try:
        opencl_available = bool(cv2.ocl.haveOpenCL())
    except Exception:
        opencl_available = False

    return {
        "cuda_available": cuda_devices > 0,
        "cuda_device_count": cuda_devices,
        "opencl_available": opencl_available,
        "active_device": "cuda" if cuda_devices > 0 else ("opencl" if opencl_available else "cpu"),
    }


@lru_cache
def get_settings() -> Settings:
    return Settings()


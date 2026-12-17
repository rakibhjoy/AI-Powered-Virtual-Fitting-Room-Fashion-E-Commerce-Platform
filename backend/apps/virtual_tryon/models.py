import uuid
from django.conf import settings
from django.db import models
from apps.products.models import Product


class TryOnSession(models.Model):
    STATUS_CHOICES = [
        ("active", "Active"),
        ("completed", "Completed"),
        ("error", "Error"),
    ]

    RENDER_MODES = [
        ("overlay_2d", "2D Pose Overlay Prototype"),
        ("mesh_3d", "3D WebGL Mesh Prototype"),
        ("ai_service", "FastAPI AI Try-On Service"),
    ]

    session_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="tryon_sessions"
    )
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="tryon_sessions")
    session_status = models.CharField(max_length=24, choices=STATUS_CHOICES, default="active")
    render_mode = models.CharField(max_length=24, choices=RENDER_MODES, default="ai_service")
    body_profile = models.JSONField(default=dict, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"TryOnSession<{self.session_id}> ({self.product.name})"


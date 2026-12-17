from pathlib import Path
from django.conf import settings
from django.core.exceptions import ValidationError


def validate_image_file(file_obj):
    ext = Path(file_obj.name).suffix.lower()
    if ext not in settings.ALLOWED_IMAGE_EXTENSIONS:
        raise ValidationError(
            f"Unsupported image extension '{ext}'. Allowed: {', '.join(sorted(settings.ALLOWED_IMAGE_EXTENSIONS))}"
        )
    if file_obj.size > settings.FILE_UPLOAD_MAX_MEMORY_SIZE:
        raise ValidationError("Image file size exceeds the 10 MB limit.")


def validate_3d_model_file(file_obj):
    ext = Path(file_obj.name).suffix.lower()
    if ext not in settings.ALLOWED_3D_EXTENSIONS:
        raise ValidationError(
            f"Unsupported 3D model extension '{ext}'. Allowed: {', '.join(sorted(settings.ALLOWED_3D_EXTENSIONS))}"
        )
    if file_obj.size > 25 * 1024 * 1024:
        raise ValidationError("3D model file size exceeds the 25 MB limit.")


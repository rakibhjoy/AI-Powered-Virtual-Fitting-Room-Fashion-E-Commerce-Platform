from rest_framework import serializers
from .models import TryOnSession


class TryOnSessionSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = TryOnSession
        fields = (
            "id",
            "session_id",
            "user",
            "product",
            "product_name",
            "session_status",
            "render_mode",
            "body_profile",
            "metadata",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "session_id", "user", "created_at", "updated_at")


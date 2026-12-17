from django.db import transaction
from rest_framework import generics, permissions, serializers
from apps.products.models import ProductVariant
from .models import InventoryLog


@transaction.atomic
def adjust_variant_stock(variant: ProductVariant, delta: int, change_type: str, note: str = "") -> InventoryLog:
    locked = ProductVariant.objects.select_for_update().get(pk=variant.pk)
    new_stock = locked.stock + delta
    if new_stock < 0:
        raise ValueError(f"Insufficient stock for SKU {locked.sku}. Available: {locked.stock}")
    locked.stock = new_stock
    locked.save(update_fields=["stock"])

    # Sync aggregate product stock
    product = locked.product
    product.stock = sum(product.variants.values_list("stock", flat=True))
    product.save(update_fields=["stock"])

    return InventoryLog.objects.create(
        variant=locked,
        change_type=change_type,
        delta=delta,
        resulting_stock=new_stock,
        note=note,
    )


class InventoryLogSerializer(serializers.ModelSerializer):
    sku = serializers.CharField(source="variant.sku", read_only=True)

    class Meta:
        model = InventoryLog
        fields = ("id", "variant", "sku", "change_type", "delta", "resulting_stock", "note", "created_at")


class InventoryLogListView(generics.ListAPIView):
    queryset = InventoryLog.objects.select_related("variant").all()
    serializer_class = InventoryLogSerializer
    permission_classes = [permissions.IsAuthenticated]


from django.db import models
from apps.products.models import ProductVariant


class InventoryLog(models.Model):
    CHANGE_TYPES = [
        ("restock", "Restock"),
        ("sale", "Sale"),
        ("adjustment", "Manual Adjustment"),
        ("return", "Return"),
    ]

    variant = models.ForeignKey(ProductVariant, on_delete=models.CASCADE, related_name="inventory_logs")
    change_type = models.CharField(max_length=20, choices=CHANGE_TYPES)
    delta = models.IntegerField()
    resulting_stock = models.PositiveIntegerField()
    note = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.variant.sku} ({self.delta:+d} -> {self.resulting_stock})"


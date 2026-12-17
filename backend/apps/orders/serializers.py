from decimal import Decimal
import uuid
from django.db import transaction
from rest_framework import serializers

from apps.cart.models import Cart
from apps.inventory.views import adjust_variant_stock
from apps.products.models import Product, ProductVariant
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ("id", "product", "product_name", "size", "color", "quantity", "unit_price", "line_total")


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = (
            "id",
            "order_number",
            "customer_name",
            "customer_email",
            "customer_phone",
            "shipping_address",
            "shipping_city",
            "shipping_postal_code",
            "shipping_country",
            "subtotal",
            "shipping_cost",
            "tax",
            "total",
            "status",
            "payment_provider",
            "payment_reference",
            "items",
            "created_at",
        )


class CheckoutItemInputSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    variant_id = serializers.IntegerField(required=False, allow_null=True)
    size = serializers.CharField(max_length=16, default="M")
    color = serializers.CharField(max_length=40, default="Default")
    quantity = serializers.IntegerField(min_value=1, max_value=20)


class CreateOrderSerializer(serializers.Serializer):
    customer_name = serializers.CharField(max_length=150)
    customer_email = serializers.EmailField()
    customer_phone = serializers.CharField(max_length=32, required=False, allow_blank=True, default="")
    shipping_address = serializers.CharField(max_length=255)
    shipping_city = serializers.CharField(max_length=100)
    shipping_postal_code = serializers.CharField(max_length=32)
    shipping_country = serializers.CharField(max_length=80, default="United States")
    payment_provider = serializers.ChoiceField(
        choices=[c[0] for c in Order.PAYMENT_PROVIDERS], default="stripe_intent"
    )
    items = CheckoutItemInputSerializer(many=True, required=False)

    @transaction.atomic
    def create_order(self, request, cart: Cart | None = None) -> Order:
        data = self.validated_data
        line_inputs = data.get("items")

        resolved_lines = []
        if line_inputs:
            for line in line_inputs:
                product = Product.objects.get(pk=line["product_id"], is_active=True)
                variant = None
                if line.get("variant_id"):
                    variant = ProductVariant.objects.filter(pk=line["variant_id"], product=product).first()
                unit_price = variant.price if variant else product.price
                resolved_lines.append((product, variant, line["size"], line["color"], line["quantity"], unit_price))
        elif cart and cart.items.exists():
            for ci in cart.items.select_related("product", "variant"):
                resolved_lines.append((ci.product, ci.variant, ci.size, ci.color, ci.quantity, ci.unit_price))

        if not resolved_lines:
            raise serializers.ValidationError({"items": "Cannot create an order with an empty cart."})

        subtotal = sum((unit_price * qty for _, _, _, _, qty, unit_price in resolved_lines), Decimal("0.00"))
        shipping_cost = Decimal("0.00") if subtotal >= Decimal("150.00") else Decimal("12.00")
        tax = (subtotal * Decimal("0.08")).quantize(Decimal("0.01"))
        total = subtotal + shipping_cost + tax

        payment_ref = (
            f"pi_arch_{uuid.uuid4().hex[:14]}"
            if data["payment_provider"] == "stripe_intent"
            else f"cod_{uuid.uuid4().hex[:10]}"
        )

        order = Order.objects.create(
            user=request.user if request.user and request.user.is_authenticated else None,
            customer_name=data["customer_name"],
            customer_email=data["customer_email"],
            customer_phone=data.get("customer_phone", ""),
            shipping_address=data["shipping_address"],
            shipping_city=data["shipping_city"],
            shipping_postal_code=data["shipping_postal_code"],
            shipping_country=data["shipping_country"],
            subtotal=subtotal,
            shipping_cost=shipping_cost,
            tax=tax,
            total=total,
            status="processing" if data["payment_provider"] == "cod" else "pending",
            payment_provider=data["payment_provider"],
            payment_reference=payment_ref,
        )

        for product, variant, size, color, qty, unit_price in resolved_lines:
            OrderItem.objects.create(
                order=order,
                product=product,
                variant=variant,
                product_name=product.name,
                size=size,
                color=color,
                quantity=qty,
                unit_price=unit_price,
                line_total=unit_price * qty,
            )
            if variant and variant.stock >= qty:
                adjust_variant_stock(variant, -qty, "sale", note=f"Order {order.order_number}")

        if cart:
            cart.items.all().delete()

        return order


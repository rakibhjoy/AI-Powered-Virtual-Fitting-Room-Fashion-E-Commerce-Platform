from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.products.models import Product, ProductVariant
from .models import Cart, CartItem
from .serializers import AddToCartSerializer, CartSerializer


def get_or_create_cart(request) -> Cart:
    if request.user and request.user.is_authenticated:
        cart, _ = Cart.objects.get_or_create(user=request.user)
        return cart

    session_key = request.headers.get("X-Cart-Session") or request.session.session_key
    if not session_key:
        request.session.create()
        session_key = request.session.session_key

    cart, _ = Cart.objects.get_or_create(session_key=session_key, user=None)
    return cart


class CartDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        cart = get_or_create_cart(request)
        serializer = CartSerializer(cart, context={"request": request})
        return Response(serializer.data)

    def delete(self, request):
        cart = get_or_create_cart(request)
        cart.items.all().delete()
        return Response(CartSerializer(cart, context={"request": request}).data)


class CartAddView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = AddToCartSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        product = get_object_or_404(Product, pk=data["product_id"], is_active=True)
        variant = None
        size = data["size"]
        color = data["color"]

        if data.get("variant_id"):
            variant = get_object_or_404(ProductVariant, pk=data["variant_id"], product=product)
            size = variant.size
            color = variant.color
        else:
            variant = ProductVariant.objects.filter(
                product=product, size__iexact=size, color__iexact=color
            ).first()

        cart = get_or_create_cart(request)
        item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            size=size,
            color=color,
            defaults={"variant": variant, "quantity": data["quantity"]},
        )
        if not created:
            item.quantity += data["quantity"]
            if variant:
                item.variant = variant
            item.save()

        return Response(CartSerializer(cart, context={"request": request}).data, status=status.HTTP_200_OK)


class CartItemDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def patch(self, request, item_id):
        cart = get_or_create_cart(request)
        item = get_object_or_404(CartItem, pk=item_id, cart=cart)
        quantity = request.data.get("quantity")
        if quantity is None:
            return Response({"detail": "quantity is required."}, status=status.HTTP_400_BAD_REQUEST)
        try:
            qty = int(quantity)
        except (TypeError, ValueError):
            return Response({"detail": "quantity must be an integer."}, status=status.HTTP_400_BAD_REQUEST)

        if qty <= 0:
            item.delete()
        else:
            item.quantity = min(qty, 20)
            item.save(update_fields=["quantity"])

        return Response(CartSerializer(cart, context={"request": request}).data)

    def delete(self, request, item_id):
        cart = get_or_create_cart(request)
        item = get_object_or_404(CartItem, pk=item_id, cart=cart)
        item.delete()
        return Response(CartSerializer(cart, context={"request": request}).data)


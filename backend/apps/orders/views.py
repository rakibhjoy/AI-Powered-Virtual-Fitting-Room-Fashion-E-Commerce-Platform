from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.cart.views import get_or_create_cart
from .models import Order
from .serializers import CreateOrderSerializer, OrderSerializer


class OrderListCreateView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        if not request.user or not request.user.is_authenticated:
            return Response({"results": []})
        orders = Order.objects.filter(user=request.user).prefetch_related("items")
        return Response({"results": OrderSerializer(orders, many=True).data})

    def post(self, request):
        serializer = CreateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        cart = get_or_create_cart(request)
        order = serializer.create_order(request, cart=cart)
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


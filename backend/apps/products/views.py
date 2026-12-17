from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .filters import ProductFilter
from .models import GarmentAsset, Product, ProductVariant
from .serializers import (
    GarmentAssetSerializer,
    ProductSerializer,
    ProductVariantSerializer,
    ProductWriteSerializer,
)


class ProductListCreateView(generics.ListCreateAPIView):
    queryset = (
        Product.objects.filter(is_active=True)
        .select_related("category", "garment_asset")
        .prefetch_related("variants")
    )
    filterset_class = ProductFilter
    search_fields = ["name", "description", "brand", "category__name"]
    ordering_fields = ["price", "created_at", "name"]
    ordering = ["-created_at"]

    def get_permissions(self):
        if self.request.method == "POST":
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return ProductWriteSerializer
        return ProductSerializer


class ProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = (
        Product.objects.all()
        .select_related("category", "garment_asset")
        .prefetch_related("variants")
    )

    def get_permissions(self):
        if self.request.method in ("PUT", "PATCH", "DELETE"):
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def get_serializer_class(self):
        if self.request.method in ("PUT", "PATCH"):
            return ProductWriteSerializer
        return ProductSerializer


class ProductVariantListView(generics.ListCreateAPIView):
    serializer_class = ProductVariantSerializer
    pagination_class = None

    def get_permissions(self):
        if self.request.method == "POST":
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        return ProductVariant.objects.filter(product_id=self.kwargs["pk"])

    def perform_create(self, serializer):
        serializer.save(product_id=self.kwargs["pk"])


class GarmentAssetUploadView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request, pk):
        product = generics.get_object_or_404(Product, pk=pk)
        asset, _ = GarmentAsset.objects.get_or_create(product=product)
        serializer = GarmentAssetSerializer(asset, data=request.data, partial=True, context={"request": request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)


from django.urls import path
from .views import (
    GarmentAssetUploadView,
    ProductDetailView,
    ProductListCreateView,
    ProductVariantListView,
)

urlpatterns = [
    path("", ProductListCreateView.as_view(), name="product-list"),
    path("<int:pk>/", ProductDetailView.as_view(), name="product-detail"),
    path("<int:pk>/variants/", ProductVariantListView.as_view(), name="product-variants"),
    path("<int:pk>/asset/", GarmentAssetUploadView.as_view(), name="product-asset-upload"),
]


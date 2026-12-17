from django.contrib import admin
from .models import GarmentAsset, Product, ProductVariant

admin.site.register(Product)
admin.site.register(ProductVariant)
admin.site.register(GarmentAsset)


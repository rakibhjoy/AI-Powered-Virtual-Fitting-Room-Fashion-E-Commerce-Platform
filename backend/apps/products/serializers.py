from rest_framework import serializers
from apps.categories.serializers import CategorySerializer
from .models import GarmentAsset, Product, ProductVariant


class ProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = ("id", "product", "size", "color", "color_hex", "sku", "stock", "price")
        read_only_fields = ("id",)


class GarmentAssetSerializer(serializers.ModelSerializer):
    resolved_front_image = serializers.SerializerMethodField()
    resolved_transparent_image = serializers.SerializerMethodField()
    resolved_thumbnail = serializers.SerializerMethodField()

    class Meta:
        model = GarmentAsset
        fields = (
            "id",
            "front_image",
            "transparent_image",
            "thumbnail",
            "front_image_url",
            "transparent_image_url",
            "thumbnail_url",
            "resolved_front_image",
            "resolved_transparent_image",
            "resolved_thumbnail",
            "optional_3d_model",
            "garment_category",
            "asset_metadata",
        )

    def _build_url(self, file_field, fallback_url):
        if file_field:
            request = self.context.get("request")
            return request.build_absolute_uri(file_field.url) if request else file_field.url
        return fallback_url

    def get_resolved_front_image(self, obj):
        return self._build_url(obj.front_image, obj.front_image_url)

    def get_resolved_transparent_image(self, obj):
        return self._build_url(obj.transparent_image, obj.transparent_image_url)

    def get_resolved_thumbnail(self, obj):
        return self._build_url(obj.thumbnail, obj.thumbnail_url or obj.transparent_image_url)


class ProductSerializer(serializers.ModelSerializer):
    category_detail = CategorySerializer(source="category", read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    garment_asset = GarmentAssetSerializer(read_only=True)
    available_colors = serializers.SerializerMethodField()
    available_sizes = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            "id",
            "name",
            "slug",
            "description",
            "price",
            "category",
            "category_detail",
            "gender",
            "brand",
            "stock",
            "is_featured",
            "is_new_arrival",
            "is_active",
            "created_at",
            "variants",
            "garment_asset",
            "available_colors",
            "available_sizes",
        )
        read_only_fields = ("id", "created_at")

    def get_available_colors(self, obj):
        seen = {}
        for v in obj.variants.all():
            if v.color not in seen:
                seen[v.color] = {"name": v.color, "hex": v.color_hex}
        return list(seen.values())

    def get_available_sizes(self, obj):
        order = ["XS", "S", "M", "L", "XL", "XXL"]
        sizes = list({v.size for v in obj.variants.all()})
        return sorted(sizes, key=lambda s: order.index(s) if s in order else 99)


class ProductWriteSerializer(serializers.ModelSerializer):
    garment_category = serializers.ChoiceField(
        choices=GarmentAsset.GARMENT_CATEGORIES, write_only=True, required=False, default="tshirts"
    )
    transparent_image_url = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = Product
        fields = (
            "id",
            "name",
            "slug",
            "description",
            "price",
            "category",
            "gender",
            "brand",
            "stock",
            "is_featured",
            "is_new_arrival",
            "is_active",
            "garment_category",
            "transparent_image_url",
        )

    def create(self, validated_data):
        garment_category = validated_data.pop("garment_category", "tshirts")
        img_url = validated_data.pop("transparent_image_url", "")
        product = super().create(validated_data)
        GarmentAsset.objects.create(
            product=product,
            garment_category=garment_category,
            front_image_url=img_url,
            transparent_image_url=img_url,
            thumbnail_url=img_url,
            asset_metadata={"widthScale": 1.38, "heightScale": 1.32, "yOffsetRatio": -0.14},
        )
        return product


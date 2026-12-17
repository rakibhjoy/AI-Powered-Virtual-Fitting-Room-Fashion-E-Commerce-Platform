from django.db import models
from apps.categories.models import Category
from .validators import validate_3d_model_file, validate_image_file


class Product(models.Model):
    GENDER_CHOICES = [
        ("men", "Men"),
        ("women", "Women"),
        ("unisex", "Unisex"),
    ]

    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    gender = models.CharField(max_length=16, choices=GENDER_CHOICES, default="unisex")
    brand = models.CharField(max_length=120, default="ATELIER V")
    stock = models.PositiveIntegerField(default=0)
    is_featured = models.BooleanField(default=False)
    is_new_arrival = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.name


class ProductVariant(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="variants")
    size = models.CharField(max_length=16)
    color = models.CharField(max_length=40)
    color_hex = models.CharField(max_length=12, default="#18181B")
    sku = models.CharField(max_length=64, unique=True)
    stock = models.PositiveIntegerField(default=0)
    price = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        unique_together = ("product", "size", "color")
        ordering = ["size", "color"]

    def __str__(self) -> str:
        return f"{self.product.name} ({self.size} / {self.color})"


class GarmentAsset(models.Model):
    GARMENT_CATEGORIES = [
        ("tshirts", "T-Shirts"),
        ("shirts", "Shirts"),
        ("dresses", "Dresses"),
        ("trousers", "Trousers"),
        ("jackets", "Jackets"),
        ("hoodies", "Hoodies"),
    ]

    GARMENT_ZONES = [
        ("upper_body", "Upper Body"),
        ("lower_body", "Lower Body"),
        ("full_body", "Full Body"),
    ]

    product = models.OneToOneField(Product, on_delete=models.CASCADE, related_name="garment_asset")
    front_image = models.ImageField(
        upload_to="garments/front/", validators=[validate_image_file], blank=True, null=True
    )
    transparent_image = models.ImageField(
        upload_to="garments/transparent/", validators=[validate_image_file], blank=True, null=True
    )
    thumbnail = models.ImageField(
        upload_to="garments/thumbnails/", validators=[validate_image_file], blank=True, null=True
    )
    front_image_url = models.CharField(max_length=500, blank=True)
    back_image_url = models.CharField(max_length=500, blank=True)
    side_image_url = models.CharField(max_length=500, blank=True)
    transparent_image_url = models.CharField(max_length=500, blank=True)
    thumbnail_url = models.CharField(max_length=500, blank=True)
    optional_3d_model = models.FileField(
        upload_to="garments/models3d/", validators=[validate_3d_model_file], blank=True, null=True
    )
    garment_category = models.CharField(max_length=32, choices=GARMENT_CATEGORIES, default="tshirts")
    garment_zone = models.CharField(max_length=24, choices=GARMENT_ZONES, default="upper_body")
    fabric_type = models.CharField(max_length=64, blank=True, default="Organic Cotton")
    pattern_type = models.CharField(max_length=64, blank=True, default="Solid")
    asset_metadata = models.JSONField(default=dict, blank=True)

    def __str__(self) -> str:
        return f"GarmentAsset<{self.product.name}>"


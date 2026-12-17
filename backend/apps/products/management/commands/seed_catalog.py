from decimal import Decimal
import json
from pathlib import Path

from django.core.management.base import BaseCommand

from apps.categories.models import Category
from apps.products.models import GarmentAsset, Product, ProductVariant

CATEGORIES = [
    ("T-Shirts", "tshirts", "unisex", "Heavyweight organic cotton tees and Italian knit polos."),
    ("Shirts", "shirts", "unisex", "Crisp tailored shirting in Italian Oxford cotton and mulberry silk."),
    ("Dresses", "dresses", "women", "Fluid bias-cut silk, pleated satin, and crepe midi dresses."),
    ("Trousers", "trousers", "unisex", "Tailored Italian wool trousers and selvedge denim jeans."),
    ("Jackets", "jackets", "unisex", "Structured wool blazers, leather bikers, trenches, bombers, and denim."),
    ("Hoodies", "hoodies", "unisex", "Brushed heavyweight French terry pullover and full-zip hoodies."),
]


class Command(BaseCommand):
    help = "Seed categories and 54+ real photorealistic clothing products (removing legacy dummy items)."

    def handle(self, *args, **options):
        catalog_path = Path(__file__).resolve().parents[5] / "scripts" / "catalog_54.json"
        if not catalog_path.exists():
            self.stderr.write(self.style.ERROR(f"Catalog file not found: {catalog_path}"))
            return

        catalog_items = json.loads(catalog_path.read_text(encoding="utf-8"))

        cat_map = {}
        for name, slug, gender, desc in CATEGORIES:
            cat, _ = Category.objects.update_or_create(
                slug=slug,
                defaults={"name": name, "gender": gender, "description": desc, "is_active": True},
            )
            cat_map[slug] = cat

        active_slugs = set()
        created_count = 0

        for item in catalog_items:
            slug = item["slug"]
            active_slugs.add(slug)
            price = Decimal(str(item["price"]))

            product, created = Product.objects.update_or_create(
                slug=slug,
                defaults={
                    "name": item["name"],
                    "description": item["description"],
                    "price": price,
                    "category": cat_map[item["category"]],
                    "gender": item["gender"],
                    "brand": item.get("brand", "ATELIER V"),
                    "is_featured": bool(item.get("is_featured", False)),
                    "is_new_arrival": bool(item.get("is_new_arrival", False)),
                    "is_active": True,
                },
            )
            if created:
                created_count += 1

            GarmentAsset.objects.update_or_create(
                product=product,
                defaults={
                    "front_image_url": item["asset"],
                    "transparent_image_url": item["asset"],
                    "thumbnail_url": item["asset"],
                    "garment_category": item["garment_category"],
                    "asset_metadata": item["metadata"],
                },
            )

            total_stock = 0
            for color_name, color_hex in item["colors"]:
                for size in item["sizes"]:
                    sku = f"ATV-{item['id']:03d}-{color_name[:3].upper()}-{size}"
                    stock = 18
                    ProductVariant.objects.update_or_create(
                        product=product,
                        size=size,
                        color=color_name,
                        defaults={
                            "color_hex": color_hex,
                            "sku": sku,
                            "stock": stock,
                            "price": price,
                        },
                    )
                    total_stock += stock

            product.stock = total_stock
            product.save(update_fields=["stock"])

        # Remove old legacy dummy products no longer in the real catalog
        stale_qs = Product.objects.exclude(slug__in=active_slugs)
        stale_count = stale_qs.count()
        if stale_count:
            stale_qs.delete()

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {len(CATEGORIES)} categories and {len(catalog_items)} real products "
                f"({created_count} newly created, {stale_count} legacy dummy products removed)."
            )
        )

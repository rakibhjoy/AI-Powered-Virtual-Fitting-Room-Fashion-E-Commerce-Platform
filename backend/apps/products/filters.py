import django_filters
from .models import Product


class ProductFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name="category__slug", lookup_expr="iexact")
    gender = django_filters.CharFilter(field_name="gender", lookup_expr="iexact")
    garment_category = django_filters.CharFilter(
        field_name="garment_asset__garment_category", lookup_expr="iexact"
    )
    min_price = django_filters.NumberFilter(field_name="price", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="price", lookup_expr="lte")
    featured = django_filters.BooleanFilter(field_name="is_featured")
    new_arrival = django_filters.BooleanFilter(field_name="is_new_arrival")

    class Meta:
        model = Product
        fields = [
            "category",
            "gender",
            "garment_category",
            "min_price",
            "max_price",
            "featured",
            "new_arrival",
        ]


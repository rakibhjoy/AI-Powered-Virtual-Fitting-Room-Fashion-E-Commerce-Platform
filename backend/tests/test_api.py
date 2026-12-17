from decimal import Decimal
from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient

from apps.products.models import Product, ProductVariant


class AtelierVBackendAPITests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_catalog")

    def setUp(self):
        self.client = APIClient()

    def test_auth_register_login_and_me(self):
        reg = self.client.post(
            "/api/auth/register/",
            {
                "email": "stylist@atelierv.test",
                "password": "StrongPassword123!",
                "first_name": "Elena",
                "last_name": "Vance",
            },
            format="json",
        )
        self.assertEqual(reg.status_code, 201)
        self.assertIn("access", reg.data["tokens"])

        login = self.client.post(
            "/api/auth/login/",
            {"email": "stylist@atelierv.test", "password": "StrongPassword123!"},
            format="json",
        )
        self.assertEqual(login.status_code, 200)
        token = login.data["tokens"]["access"]

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        me = self.client.get("/api/auth/me/")
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.data["email"], "stylist@atelierv.test")

    def test_products_categories_filtering_and_variants(self):
        cats = self.client.get("/api/categories/")
        self.assertEqual(cats.status_code, 200)
        self.assertGreaterEqual(len(cats.data), 6)

        women = self.client.get("/api/products/?gender=women")
        self.assertEqual(women.status_code, 200)
        self.assertGreater(len(women.data["results"]), 0)
        for p in women.data["results"]:
            self.assertEqual(p["gender"], "women")

        under_100 = self.client.get("/api/products/?max_price=100")
        self.assertEqual(under_100.status_code, 200)
        for p in under_100.data["results"]:
            self.assertLessEqual(Decimal(p["price"]), Decimal("100.00"))

        first_product = Product.objects.first()
        detail = self.client.get(f"/api/products/{first_product.id}/")
        self.assertEqual(detail.status_code, 200)
        self.assertIn("garment_asset", detail.data)

        variants = self.client.get(f"/api/products/{first_product.id}/variants/")
        self.assertEqual(variants.status_code, 200)
        self.assertGreater(len(variants.data), 0)

    def test_cart_calculations_and_checkout_order_flow(self):
        product = Product.objects.get(slug="heather-grey-heavyweight-tee")
        variant = ProductVariant.objects.filter(product=product, size="M").first()
        initial_stock = variant.stock
        headers = {"HTTP_X_CART_SESSION": "test-session-123"}

        # Add 2 units to cart
        add_res = self.client.post(
            "/api/cart/add/",
            {
                "product_id": product.id,
                "variant_id": variant.id,
                "size": variant.size,
                "color": variant.color,
                "quantity": 2,
            },
            format="json",
            **headers,
        )
        self.assertEqual(add_res.status_code, 200)
        self.assertEqual(add_res.data["total_items"], 2)
        expected_subtotal = Decimal(variant.price) * 2
        self.assertEqual(Decimal(add_res.data["subtotal"]), expected_subtotal)

        # Place order from cart
        order_res = self.client.post(
            "/api/orders/",
            {
                "customer_name": "Elena Vance",
                "customer_email": "elena@example.com",
                "shipping_address": "100 Mercer St",
                "shipping_city": "New York",
                "shipping_postal_code": "10012",
                "shipping_country": "United States",
                "payment_provider": "stripe_intent",
            },
            format="json",
            **headers,
        )
        self.assertEqual(order_res.status_code, 201)
        self.assertTrue(order_res.data["order_number"].startswith("ATV-"))
        self.assertEqual(Decimal(order_res.data["subtotal"]), expected_subtotal)

        # Verify variant stock decremented
        variant.refresh_from_db()
        self.assertEqual(variant.stock, initial_stock - 2)

        # Verify cart is cleared after checkout
        cart_res = self.client.get("/api/cart/", **headers)
        self.assertEqual(cart_res.data["total_items"], 0)

    def test_checkout_validation_rejects_empty_cart(self):
        res = self.client.post(
            "/api/orders/",
            {
                "customer_name": "Test User",
                "customer_email": "test@example.com",
                "shipping_address": "1 Main St",
                "shipping_city": "Boston",
                "shipping_postal_code": "02101",
            },
            format="json",
            HTTP_X_CART_SESSION="empty-session-999",
        )
        self.assertEqual(res.status_code, 400)

    def test_tryon_session_creation(self):
        product = Product.objects.first()
        res = self.client.post(
            "/api/tryon/session/",
            {"product": product.id, "render_mode": "overlay_2d", "session_status": "active"},
            format="json",
        )
        self.assertEqual(res.status_code, 201)
        self.assertIn("session_id", res.data)


from unittest import mock

import requests
from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APITestCase

from apps.core.factories import CategoryFactory, CouponFactory, DeliveryZoneFactory, OptionFactory, OptionGroupFactory, OrderFactory, ProductFactory, PromotionFactory, SellerProfileFactory, UserFactory
from apps.products.models import Category
from apps.core.models import StoreSettings

from .models import Order

User = get_user_model()


class OrderApiTests(APITestCase):
    def setUp(self):
        self.category = CategoryFactory(name="Tissus", slug="tissus")
        self.product = ProductFactory(
            category=self.category, name="Pagne", slug="pagne", price_xof=2000, stock=10
        )
        self.staff_user = UserFactory(username="admin", is_staff=True)
        self.regular_user = UserFactory(username="client")

    @mock.patch("apps.notifications.services.requests.post", side_effect=requests.exceptions.ConnectionError)
    def test_create_order_computes_total_and_snapshots_price(self, mock_post):
        self.client.force_authenticate(user=self.regular_user)
        payload = {
            "full_name": "Jean Client",
            "phone": "+2290190000000",
            "address": "Fidjrossè",
            "items": [{"product_id": self.product.id, "quantity": 3}],
        }
        response = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["total_xof"], 6000)
        self.assertEqual(response.data["items"][0]["unit_price_xof"], 2000)
        self.assertEqual(Order.objects.count(), 1)
        self.assertEqual(Order.objects.get().customer, self.regular_user)

    def test_anonymous_cannot_create_order(self):
        payload = {
            "full_name": "Jean Client",
            "phone": "+2290190000000",
            "address": "Fidjrossè",
            "items": [{"product_id": self.product.id, "quantity": 1}],
        }
        response = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(response.status_code, 401)
        self.assertEqual(Order.objects.count(), 0)

    @mock.patch("apps.notifications.services.requests.post", side_effect=requests.exceptions.ConnectionError)
    def test_create_order_with_unknown_product_returns_clear_message(self, mock_post):
        self.client.force_authenticate(user=self.regular_user)
        # Un product_id absent du catalogue (panier localStorage périmé) doit
        # renvoyer un message lisible, pas le brut DRF « Clé primaire … non valide ».
        payload = {
            "full_name": "Jean Client",
            "phone": "+2290190000000",
            "address": "Fidjrossè",
            "items": [{"product_id": 999999, "quantity": 1}],
        }
        response = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(Order.objects.count(), 0)
        # DRF peut renvoyer items comme liste de dicts ou dict indexé par position.
        items_err = response.data["items"]
        child = items_err[0] if isinstance(items_err, list) else items_err[next(iter(items_err))]
        msg = child["product_id"][0]
        self.assertIn("n'est plus disponible", str(msg))
        self.assertNotIn("Clé primaire", str(msg))

    @mock.patch("apps.notifications.services.requests.post", side_effect=requests.exceptions.ConnectionError)
    def test_create_order_rejects_missing_required_option(self, mock_post):
        self.client.force_authenticate(user=self.regular_user)
        group = OptionGroupFactory(product=self.product, is_required=True, min_selections=1, max_selections=1)
        OptionFactory(group=group, price_xof=500)
        payload = {
            "full_name": "Jean Client",
            "phone": "+2290190000000",
            "address": "Fidjrossè",
            "items": [{"product_id": self.product.id, "quantity": 1}],
        }
        response = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(Order.objects.count(), 0)

    @mock.patch("apps.notifications.services.requests.post", side_effect=requests.exceptions.ConnectionError)
    def test_food_branch_options_are_optional(self, mock_post):
        self.client.force_authenticate(user=self.regular_user)
        repas = Category.objects.get(slug="food").children.get(slug="repas")
        product = ProductFactory(category=repas, price_xof=3000, stock=0, made_to_order=True)
        group = OptionGroupFactory(product=product, is_required=True, min_selections=1, max_selections=1)
        OptionFactory(group=group, price_xof=500)
        payload = {
            "full_name": "Jean Client",
            "phone": "+2290190000000",
            "address": "Fidjrossè",
            "items": [{"product_id": product.id, "quantity": 1}],
        }
        response = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["total_xof"], 3000)


    @mock.patch("apps.notifications.services.requests.post", side_effect=requests.exceptions.ConnectionError)
    def test_create_order_normalizes_option_price_from_database(self, mock_post):
        self.client.force_authenticate(user=self.regular_user)
        group = OptionGroupFactory(product=self.product, is_required=True, min_selections=1, max_selections=1)
        option = OptionFactory(group=group, price_xof=500)
        payload = {
            "full_name": "Jean Client",
            "phone": "+2290190000000",
            "address": "Fidjrossè",
            "items": [{
                "product_id": self.product.id,
                "quantity": 1,
                "selected_options": [{"group_id": group.id, "option_id": option.id, "price_xof": 0}],
            }],
        }
        response = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["total_xof"], 2500)
        self.assertEqual(response.data["items"][0]["selected_options"][0]["price_xof"], 500)

    @mock.patch("apps.notifications.services.requests.post", side_effect=requests.exceptions.ConnectionError)
    def test_create_order_with_delivery_zone_adds_fee(self, mock_post):
        self.client.force_authenticate(user=self.regular_user)
        zone = DeliveryZoneFactory(name="Zone Commande Test", fee_xof=500)
        payload = {
            "full_name": "Jean Client",
            "phone": "+2290190000000",
            "address": "Fidjrossè",
            "items": [{"product_id": self.product.id, "quantity": 2}],
            "delivery_zone_id": zone.id,
        }
        response = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["total_xof"], 4500)
        self.assertEqual(response.data["delivery_zone"]["id"], zone.id)
        order = Order.objects.get()
        self.assertEqual(order.delivery_zone_id, zone.id)

    def test_create_order_blocked_during_maintenance_mode(self):
        self.client.force_authenticate(user=self.regular_user)
        StoreSettings.objects.update_or_create(pk=1, defaults={"maintenance_mode": True})
        payload = {
            "full_name": "Jean Client",
            "phone": "+2290190000000",
            "address": "Fidjrossè",
            "items": [{"product_id": self.product.id, "quantity": 1}],
        }
        response = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(Order.objects.count(), 0)

    def test_create_order_requires_at_least_one_item(self):
        self.client.force_authenticate(user=self.regular_user)
        payload = {"full_name": "Jean", "phone": "+2290190000000", "address": "Fidjrossè", "items": []}
        response = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(response.status_code, 400)

    def test_anonymous_cannot_list_orders(self):
        response = self.client.get("/api/orders/")
        self.assertEqual(response.status_code, 401)

    @mock.patch("apps.notifications.services.requests.post", side_effect=requests.exceptions.ConnectionError)
    def test_non_staff_can_list_own_orders_only(self, mock_post):
        owner = UserFactory(username="owner")
        self.client.force_authenticate(user=owner)
        create_response = self.client.post(
            "/api/orders/",
            {
                "full_name": "Jean",
                "phone": "+2290190000000",
                "address": "Fidjrossè",
                "items": [{"product_id": self.product.id, "quantity": 1}],
            },
            format="json",
        )
        order_id = create_response.data["id"]

        self.client.force_authenticate(user=self.regular_user)
        response = self.client.get("/api/orders/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 0)

        detail_response = self.client.get(f"/api/orders/{order_id}/")
        self.assertEqual(detail_response.status_code, 404)

        self.client.force_authenticate(user=owner)
        own_response = self.client.get("/api/orders/")
        self.assertEqual(own_response.status_code, 200)
        self.assertEqual(own_response.data["count"], 1)
        self.assertEqual(own_response.data["results"][0]["id"], order_id)

    @mock.patch("apps.notifications.services.requests.post", side_effect=requests.exceptions.ConnectionError)
    def test_staff_can_list_and_update_order_status(self, mock_post):
        self.client.force_authenticate(user=self.regular_user)
        create_response = self.client.post(
            "/api/orders/",
            {
                "full_name": "Jean",
                "phone": "+2290190000000",
                "address": "Fidjrossè",
                "items": [{"product_id": self.product.id, "quantity": 1}],
            },
            format="json",
        )
        order_id = create_response.data["id"]

        self.client.force_authenticate(user=self.staff_user)
        list_response = self.client.get("/api/orders/")
        self.assertEqual(list_response.status_code, 200)

        patch_response = self.client.patch(f"/api/orders/{order_id}/", {"status": "prepared"}, format="json")
        self.assertEqual(patch_response.status_code, 200)
        self.assertEqual(patch_response.data["status"], "prepared")

    @mock.patch("apps.notifications.services.requests.post", side_effect=requests.exceptions.ConnectionError)
    def test_valid_coupon_discounts_total_and_increments_usage(self, mock_post):
        coupon = CouponFactory(code="PROMO10", discount_percent=10, max_uses=5, used_count=0)
        self.client.force_authenticate(user=self.regular_user)
        payload = {
            "full_name": "Jean Client",
            "phone": "+2290190000000",
            "address": "Fidjrossè",
            "coupon_code": "promo10",
            "items": [{"product_id": self.product.id, "quantity": 5}],
        }
        response = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["discount_xof"], 1000)
        self.assertEqual(response.data["total_xof"], 9000)
        self.assertEqual(response.data["coupon_code"], "PROMO10")
        coupon.refresh_from_db()
        self.assertEqual(coupon.used_count, 1)

    def test_invalid_coupon_rejects_order_creation(self):
        self.client.force_authenticate(user=self.regular_user)
        payload = {
            "full_name": "Jean Client",
            "phone": "+2290190000000",
            "address": "Fidjrossè",
            "coupon_code": "DOESNOTEXIST",
            "items": [{"product_id": self.product.id, "quantity": 1}],
        }
        response = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(Order.objects.count(), 0)

    @mock.patch("apps.notifications.services.requests.post", side_effect=requests.exceptions.ConnectionError)
    def test_ordering_made_to_order_product_does_not_decrement_stock(self, mock_post):
        repas = Category.objects.get(slug="food").children.get(slug="repas")
        dish = ProductFactory(
            category=repas,
            name="Crêpes",
            slug="crepes",
            price_xof=1500,
            stock=0,
            made_to_order=True,
        )
        self.client.force_authenticate(user=self.regular_user)
        payload = {
            "full_name": "Jean Client",
            "phone": "+2290190000000",
            "address": "Fidjrossè",
            "items": [{"product_id": dish.id, "quantity": 3}],
        }
        response = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(response.status_code, 201)
        dish.refresh_from_db()
        self.assertEqual(dish.stock, 0)

    def test_ordering_physical_product_decrements_stock(self):
        self.client.force_authenticate(user=self.regular_user)
        payload = {
            "full_name": "Jean Client",
            "phone": "+2290190000000",
            "address": "Fidjrossè",
            "items": [{"product_id": self.product.id, "quantity": 3}],
        }
        response = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(response.status_code, 201)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 7)

    def test_cancelling_made_to_order_order_does_not_restore_stock(self):
        repas = Category.objects.get(slug="food").children.get(slug="repas")
        dish = ProductFactory(
            category=repas,
            name="Crêpes",
            slug="crepes",
            price_xof=1500,
            stock=0,
            made_to_order=True,
        )
        order = OrderFactory(customer=self.regular_user)
        order.items.create(product=dish, quantity=2, unit_price_xof=1500)
        order.cancel("Annulation test")
        dish.refresh_from_db()
        self.assertEqual(dish.stock, 0)

    @mock.patch("apps.notifications.services.requests.post", side_effect=requests.exceptions.ConnectionError)
    def test_order_without_coupon_has_zero_discount(self, mock_post):
        self.client.force_authenticate(user=self.regular_user)
        payload = {
            "full_name": "Jean Client",
            "phone": "+2290190000000",
            "address": "Fidjrossè",
            "items": [{"product_id": self.product.id, "quantity": 1}],
        }
        response = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["discount_xof"], 0)
        self.assertEqual(response.data["coupon_code"], "")

    @mock.patch("apps.notifications.services.requests.post", side_effect=requests.exceptions.ConnectionError)
    def test_active_product_promotion_reduces_order_price(self, mock_post):
        promotion = PromotionFactory(
            name="Soldes",
            discount_percent=20,
        )
        promotion.products.add(self.product)
        self.client.force_authenticate(user=self.regular_user)

        response = self.client.post(
            "/api/orders/",
            {
                "full_name": "Jean Client",
                "phone": "+2290190000000",
                "address": "Fidjrossè",
                "items": [{"product_id": self.product.id, "quantity": 2}],
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["items"][0]["unit_price_xof"], 1600)
        self.assertEqual(response.data["discount_xof"], 800)
        self.assertEqual(response.data["total_xof"], 3200)

    @mock.patch("apps.notifications.services.requests.post", side_effect=requests.exceptions.ConnectionError)
    def test_seller_coupon_only_discounts_that_sellers_items(self, mock_post):
        seller = SellerProfileFactory(plan="BUSINESS")
        seller_product = ProductFactory(
            seller=seller, category=self.category, price_xof=1000, stock=10
        )
        coupon = CouponFactory(
            code="SHOP10", seller=seller, discount_percent=10, max_uses=5
        )
        self.client.force_authenticate(user=self.regular_user)

        response = self.client.post(
            "/api/orders/",
            {
                "full_name": "Jean Client",
                "phone": "+2290190000000",
                "address": "Fidjrossè",
                "coupon_code": coupon.code,
                "items": [
                    {"product_id": self.product.id, "quantity": 1},
                    {"product_id": seller_product.id, "quantity": 1},
                ],
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["discount_xof"], 100)
        self.assertEqual(response.data["total_xof"], 2900)


class OrderAdminTests(TestCase):
    def setUp(self):
        from apps.core.factories import SuperUserFactory
        self.admin = SuperUserFactory(username="order-admin")
        self.client.force_login(self.admin)

    def test_order_changelist(self):
        response = self.client.get("/admin/orders/order/")
        self.assertEqual(response.status_code, 200)

    def test_order_add_form_is_read_only(self):
        response = self.client.get("/admin/orders/order/add/")
        self.assertEqual(response.status_code, 403)

    def test_order_change_form(self):
        from apps.core.factories import OrderFactory
        order = OrderFactory()
        response = self.client.get(f"/admin/orders/order/{order.pk}/change/")
        self.assertEqual(response.status_code, 200)

    def test_non_staff_cannot_access(self):
        from apps.core.factories import UserFactory
        user = UserFactory(username="regular")
        self.client.force_login(user)
        response = self.client.get("/admin/orders/order/")
        self.assertEqual(response.status_code, 302)

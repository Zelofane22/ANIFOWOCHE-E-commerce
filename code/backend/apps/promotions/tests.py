from datetime import timedelta

from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APITestCase

from apps.core.factories import (
    CategoryFactory,
    CouponFactory,
    ProductFactory,
    PromotionFactory,
    SellerProfileFactory,
    ShopFactory,
    UserFactory,
)


class ValidateCouponApiTests(APITestCase):
    def setUp(self):
        self.now = timezone.now()
        self.valid_coupon = CouponFactory(code="WELCOME10", discount_percent=10, max_uses=5, used_count=1)
        self.expired_coupon = CouponFactory(
            code="EXPIRED", discount_percent=20, expires_at=self.now - timedelta(days=1)
        )
        self.exhausted_coupon = CouponFactory(
            code="EXHAUSTED", discount_percent=15, max_uses=1, used_count=1
        )
        self.inactive_coupon = CouponFactory(code="OFF", discount_percent=5, is_active=False)

    def test_valid_coupon_is_accepted_case_insensitively(self):
        response = self.client.post("/api/promotions/coupons/validate/", {"code": "welcome10"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["discount_percent"], 10)

    def test_expired_coupon_is_rejected(self):
        response = self.client.post("/api/promotions/coupons/validate/", {"code": "EXPIRED"}, format="json")
        self.assertEqual(response.status_code, 400)

    def test_exhausted_coupon_is_rejected(self):
        response = self.client.post("/api/promotions/coupons/validate/", {"code": "EXHAUSTED"}, format="json")
        self.assertEqual(response.status_code, 400)

    def test_inactive_coupon_is_rejected(self):
        response = self.client.post("/api/promotions/coupons/validate/", {"code": "OFF"}, format="json")
        self.assertEqual(response.status_code, 400)

    def test_unknown_coupon_is_rejected(self):
        response = self.client.post("/api/promotions/coupons/validate/", {"code": "DOESNOTEXIST"}, format="json")
        self.assertEqual(response.status_code, 400)


class SellerPromotionManagementApiTests(APITestCase):
    def setUp(self):
        self.user = UserFactory(username="business-promo-seller")
        self.seller = SellerProfileFactory(
            user=self.user, plan="BUSINESS", display_name="Business Boutique"
        )
        self.category = CategoryFactory(name="Accessoires")
        self.product = ProductFactory(
            seller=self.seller, category=self.category, name="Sac en tissu"
        )
        self.client.force_authenticate(user=self.user)

    def test_pro_plan_cannot_manage_promotions_or_coupons(self):
        self.seller.plan = "PRO"
        self.seller.save(update_fields=["plan"])

        promotion_response = self.client.get("/api/seller/promotions/")
        coupon_response = self.client.get("/api/seller/coupons/")

        self.assertEqual(promotion_response.status_code, 403)
        self.assertEqual(promotion_response.data["required_plan"], "BUSINESS")
        self.assertEqual(coupon_response.status_code, 403)
        self.assertEqual(coupon_response.data["required_plan"], "BUSINESS")

    def test_business_can_create_product_promotion(self):
        now = timezone.now()
        response = self.client.post(
            "/api/seller/promotions/",
            {
                "name": "Soldes",
                "discount_percent": 20,
                "products": [self.product.id],
                "categories": [],
                "starts_at": now.isoformat(),
                "ends_at": (now + timedelta(days=3)).isoformat(),
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["products"], [self.product.id])
        self.assertEqual(self.seller.promotions.count(), 1)

        other_seller = SellerProfileFactory(plan="BUSINESS")
        other_promotion = PromotionFactory(seller=other_seller)
        list_response = self.client.get("/api/seller/promotions/")
        self.assertEqual(
            [item["id"] for item in list_response.data["results"]],
            [response.data["id"]],
        )
        self.assertNotEqual(response.data["id"], other_promotion.id)

    def test_business_coupon_is_owned_by_seller_and_validates_for_its_products(self):
        create_response = self.client.post(
            "/api/seller/coupons/",
            {
                "code": "spring10",
                "discount_percent": 10,
                "max_uses": 5,
                "is_active": True,
            },
            format="json",
        )
        self.assertEqual(create_response.status_code, 201)
        self.assertEqual(create_response.data["code"], "SPRING10")

        validate_response = self.client.post(
            "/api/promotions/coupons/validate/",
            {"code": "spring10", "product_ids": [self.product.id]},
            format="json",
        )

        self.assertEqual(validate_response.status_code, 200)
        self.assertEqual(validate_response.data["seller_id"], self.seller.id)
        self.assertEqual(self.seller.coupons.count(), 1)

        other_seller = SellerProfileFactory(plan="BUSINESS")
        CouponFactory(seller=other_seller, code="OTHER10")
        list_response = self.client.get("/api/seller/coupons/")
        self.assertEqual(
            [item["id"] for item in list_response.data["results"]],
            [create_response.data["id"]],
        )

    def test_seller_cannot_target_another_sellers_product(self):
        other_seller = SellerProfileFactory(plan="BUSINESS")
        other_product = ProductFactory(seller=other_seller, category=self.category)
        now = timezone.now()

        response = self.client.post(
            "/api/seller/promotions/",
            {
                "name": "Promotion croisée",
                "discount_percent": 20,
                "products": [other_product.id],
                "starts_at": now.isoformat(),
                "ends_at": (now + timedelta(days=3)).isoformat(),
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_seller_coupon_requires_a_matching_cart_product(self):
        coupon = CouponFactory(
            code="OWN10", seller=self.seller, discount_percent=10, max_uses=5
        )
        other_product = ProductFactory()

        response = self.client.post(
            "/api/promotions/coupons/validate/",
            {"code": coupon.code, "product_ids": [other_product.id]},
            format="json",
        )

        self.assertEqual(response.status_code, 400)


class ProductDiscountAnnotationTests(APITestCase):
    def setUp(self):
        self.category = CategoryFactory(name="Tissus", slug="tissus")
        self.direct_product = ProductFactory(
            category=self.category, name="Bazin riche", slug="bazin-riche", price_xof=10000, stock=5
        )
        self.category_product = ProductFactory(
            category=self.category, name="Wax collection", slug="wax-collection", price_xof=8000, stock=5
        )
        self.other_category = CategoryFactory(name="Vêtements", slug="vetements")
        self.untouched_product = ProductFactory(
            category=self.other_category, name="Chemise unie", slug="chemise-unie", price_xof=5000, stock=5
        )
        now = timezone.now()
        active_on_product = PromotionFactory(
            name="Promo Bazin",
            discount_percent=20,
            is_active=True,
            starts_at=now - timedelta(days=1),
            ends_at=now + timedelta(days=1),
        )
        active_on_product.products.add(self.direct_product)

        active_on_category = PromotionFactory(
            name="Promo Tissus",
            discount_percent=10,
            is_active=True,
            starts_at=now - timedelta(days=1),
            ends_at=now + timedelta(days=1),
        )
        active_on_category.categories.add(self.category)

        expired = PromotionFactory(
            name="Promo expirée",
            discount_percent=50,
            is_active=True,
            starts_at=now - timedelta(days=10),
            ends_at=now - timedelta(days=5),
        )
        expired.products.add(self.untouched_product)

    def test_product_directly_targeted_gets_highest_applicable_discount(self):
        response = self.client.get("/api/products/bazin-riche/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["discount_percent"], 20)
        self.assertEqual(response.data["discounted_price_xof"], 8000)

    def test_product_covered_only_by_category_promotion_gets_it(self):
        response = self.client.get("/api/products/wax-collection/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["discount_percent"], 10)
        self.assertEqual(response.data["discounted_price_xof"], 7200)

    def test_expired_promotion_does_not_apply(self):
        response = self.client.get("/api/products/chemise-unie/")
        self.assertEqual(response.status_code, 200)
        self.assertIsNone(response.data["discount_percent"])
        self.assertIsNone(response.data["discounted_price_xof"])

    def test_seller_promotion_applies_only_to_that_business_sellers_products(self):
        seller = SellerProfileFactory(plan="BUSINESS")
        shop = ShopFactory(seller=seller)
        seller_product = ProductFactory(seller=seller, shop=shop, category=self.category)
        other_product = ProductFactory(category=self.category)
        promotion = PromotionFactory(seller=seller, discount_percent=25)
        promotion.products.add(seller_product, other_product)

        seller_response = self.client.get(f"/api/products/{seller_product.slug}/")
        shop_response = self.client.get(f"/api/public/shops/{shop.slug}/")
        shop_product_response = self.client.get(
            f"/api/public/shops/{shop.slug}/products/{seller_product.slug}/"
        )
        other_response = self.client.get(f"/api/products/{other_product.slug}/")

        self.assertEqual(seller_response.data["discount_percent"], 25)
        self.assertEqual(shop_response.data["products"][0]["discount_percent"], 25)
        self.assertEqual(shop_product_response.data["discount_percent"], 25)
        self.assertEqual(other_response.data["discount_percent"], 10)

        seller.plan = "PRO"
        seller.save(update_fields=["plan"])
        downgraded_response = self.client.get(f"/api/products/{seller_product.slug}/")
        self.assertEqual(downgraded_response.data["discount_percent"], 10)


class PromotionAdminTests(TestCase):
    """Les promotions et coupons ne sont plus exposés dans le backoffice."""

    def setUp(self):
        from apps.core.factories import SuperUserFactory
        self.admin = SuperUserFactory(username="promo-admin")
        self.client.force_login(self.admin)

    def test_promotion_not_exposed(self):
        response = self.client.get("/admin/promotions/promotion/")
        self.assertEqual(response.status_code, 404)

    def test_coupon_not_exposed(self):
        response = self.client.get("/admin/promotions/coupon/")
        self.assertEqual(response.status_code, 404)

    def test_non_staff_cannot_access(self):
        from apps.core.factories import UserFactory
        user = UserFactory(username="regular-promo")
        self.client.force_login(user)
        response = self.client.get("/admin/promotions/coupon/")
        self.assertEqual(response.status_code, 302)

from datetime import timedelta
from unittest import mock

import requests
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from io import BytesIO
from PIL import Image
from django.test import SimpleTestCase, TestCase
from django.utils import timezone
from rest_framework.test import APITestCase

from apps.core.factories import (
    CategoryFactory,
    OrderFactory,
    OrderItemFactory,
    ProductFactory,
    SellerProfileFactory,
    ShopFactory,
    SuperUserFactory,
    UserFactory,
)
from apps.orders.models import Order, OrderItem

from apps.products.models import Category, Product

from .limits import required_plan_for
from .models import SellerProfile, SellerSubscription, Shop

User = get_user_model()


class SellerApiTests(APITestCase):
    def test_seller_register_creates_user_profile_shop_and_tokens(self):
        payload = {
            "username": "vendeuse",
            "email": "vendeuse@example.com",
            "password": "StrongPass123!",
            "password2": "StrongPass123!",
            "accept_terms": True,
            "display_name": "Afi Boutique",
            "phone": "+2290190000000",
            "city": "Cotonou",
            "shop_name": "Afi Wax",
            "shop_slug": "afi-wax",
            "shop_description": "Tissus et accessoires",
        }

        response = self.client.post("/api/seller/register/", payload, format="json")

        self.assertEqual(response.status_code, 201)
        self.assertIn("access", response.data)
        self.assertEqual(response.data["seller"]["display_name"], "Afi Boutique")
        self.assertEqual(response.data["seller"]["shop"]["slug"], "afi-wax")
        self.assertEqual(User.objects.count(), 1)
        self.assertEqual(SellerProfile.objects.count(), 1)
        self.assertEqual(Shop.objects.count(), 1)

    def test_seller_register_rejects_duplicate_slug(self):
        user = UserFactory(username="owner")
        seller = SellerProfileFactory(user=user, display_name="Owner", phone="+2290190000000")
        ShopFactory(seller=seller, name="Afi Wax", whatsapp_phone="+2290190000000")

        response = self.client.post(
            "/api/seller/register/",
            {
                "username": "vendeuse",
                "password": "StrongPass123!",
                "password2": "StrongPass123!",
                "accept_terms": True,
                "display_name": "Afi Boutique",
                "phone": "+2290191000000",
                "shop_name": "Afi Wax",
                "shop_slug": "afi-wax",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(User.objects.count(), 1)

    def test_authenticated_seller_can_read_and_update_profile(self):
        user = UserFactory(username="vendeuse")
        seller = SellerProfileFactory(user=user, display_name="Afi Boutique", phone="+2290190000000")
        ShopFactory(seller=seller, name="Afi Wax", whatsapp_phone="+2290190000000")
        self.client.force_authenticate(user=user)

        response = self.client.get("/api/seller/profile/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["shop"]["public_path"], "/sellers/afi-wax")

        patch_response = self.client.patch(
            "/api/seller/profile/",
            {
                "display_name": "Afi Seller",
                "city": "Porto-Novo",
                "shop": {"name": "Afi Mode", "city": "Porto-Novo", "description": "Mode femme"},
            },
            format="json",
        )
        self.assertEqual(patch_response.status_code, 200)
        seller.refresh_from_db()
        seller.shop.refresh_from_db()
        self.assertEqual(seller.display_name, "Afi Seller")
        self.assertEqual(seller.shop.name, "Afi Mode")

    def test_seller_profile_update_accepts_unchanged_shop_slug(self):
        user = UserFactory(username="vendeuse")
        seller = SellerProfileFactory(user=user, display_name="Afi Boutique", phone="+2290190000000")
        ShopFactory(seller=seller, name="Afi Wax", whatsapp_phone="+2290190000000")
        self.client.force_authenticate(user=user)

        patch_response = self.client.patch(
            "/api/seller/profile/",
            {
                "display_name": "Afi Seller",
                "shop": {"name": "Afi Wax", "slug": "afi-wax", "city": "Cotonou"},
            },
            format="json",
        )

        self.assertEqual(patch_response.status_code, 200)
        seller.refresh_from_db()
        seller.shop.refresh_from_db()
        self.assertEqual(seller.display_name, "Afi Seller")
        self.assertEqual(seller.shop.slug, "afi-wax")

    def test_seller_profile_update_rejects_slug_taken_by_other_shop(self):
        user = UserFactory(username="vendeuse")
        seller = SellerProfileFactory(user=user, display_name="Afi Boutique", phone="+2290190000000")
        ShopFactory(seller=seller, name="Afi Wax", whatsapp_phone="+2290190000000")
        other_user = UserFactory(username="autre")
        other_seller = SellerProfileFactory(user=other_user, display_name="Autre", phone="+2290191000000")
        ShopFactory(seller=other_seller, name="Mode Elite", whatsapp_phone="+2290191000000")
        self.client.force_authenticate(user=user)

        patch_response = self.client.patch(
            "/api/seller/profile/",
            {"shop": {"name": "Afi Wax", "slug": "mode-elite"}},
            format="json",
        )

        self.assertEqual(patch_response.status_code, 400)
        self.assertIn("slug", patch_response.data["shop"])

    def test_shop_slug_availability_endpoint(self):
        user = UserFactory(username="vendeuse")
        seller = SellerProfileFactory(user=user, display_name="Afi Boutique", phone="+2290190000000")
        ShopFactory(seller=seller, name="Afi Wax", whatsapp_phone="+2290190000000")
        other_user = UserFactory(username="autre")
        other_seller = SellerProfileFactory(user=other_user, display_name="Autre", phone="+2290191000000")
        ShopFactory(seller=other_seller, name="Mode Elite", whatsapp_phone="+2290191000000")
        self.client.force_authenticate(user=user)

        own = self.client.get("/api/seller/shop/slug-availability/", {"slug": "afi-wax"})
        self.assertEqual(own.status_code, 200)
        self.assertTrue(own.data["available"])

        taken = self.client.get("/api/seller/shop/slug-availability/", {"slug": "mode-elite"})
        self.assertEqual(taken.status_code, 200)
        self.assertFalse(taken.data["available"])

        free = self.client.get("/api/seller/shop/slug-availability/", {"slug": "nouvelle-boutique"})
        self.assertEqual(free.status_code, 200)
        self.assertTrue(free.data["available"])

    def test_shop_slug_availability_is_public_for_registration(self):
        # Utilisé pendant l'inscription vendeur, donc accessible sans compte.
        other_user = UserFactory(username="autre")
        other_seller = SellerProfileFactory(user=other_user, display_name="Autre", phone="+2290191000000")
        ShopFactory(seller=other_seller, name="Mode Elite", whatsapp_phone="+2290191000000")
        self.client.force_authenticate(user=None)

        taken = self.client.get("/api/seller/shop/slug-availability/", {"slug": "Mode Élite"})
        self.assertEqual(taken.status_code, 200)
        self.assertEqual(taken.data["slug"], "mode-elite")
        self.assertFalse(taken.data["available"])

        free = self.client.get("/api/seller/shop/slug-availability/", {"slug": "nouvelle-boutique"})
        self.assertEqual(free.status_code, 200)
        self.assertTrue(free.data["available"])

    def test_public_shop_is_available_by_slug(self):
        user = UserFactory(username="vendeuse")
        seller = SellerProfileFactory(user=user, display_name="Afi Boutique", phone="+2290190000000")
        ShopFactory(
            seller=seller,
            name="Afi Wax",
            whatsapp_phone="+2290190000000",
            city="Cotonou",
        )

        response = self.client.get("/api/public/shops/afi-wax/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["name"], "Afi Wax")

    def test_public_shop_returns_only_active_seller_products(self):
        category = CategoryFactory(name="Tissus", slug="tissus")
        user = UserFactory(username="vendeuse")
        seller = SellerProfileFactory(user=user, display_name="Afi Boutique", phone="+2290190000000")
        ShopFactory(seller=seller, name="Afi Wax", whatsapp_phone="+2290190000000")
        other_user = UserFactory(username="autre")
        other_seller = SellerProfileFactory(user=other_user, display_name="Autre", phone="+2290191000000")
        ProductFactory(
            seller=seller,
            category=category,
            name="Pagne publié",
            slug="pagne-publie",
            price_xof=5000,
            stock=5,
        )
        ProductFactory(
            seller=seller,
            category=category,
            name="Pagne archivé",
            slug="pagne-archive",
            price_xof=4000,
            stock=0,
            is_active=False,
        )
        ProductFactory(
            seller=other_seller,
            category=category,
            name="Produit autre",
            slug="produit-autre",
            price_xof=6000,
            stock=5,
        )

        response = self.client.get("/api/public/shops/afi-wax/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual([product["slug"] for product in response.data["products"]], ["pagne-publie"])

    def test_dashboard_requires_authenticated_seller(self):
        response = self.client.get("/api/seller/dashboard/")
        self.assertEqual(response.status_code, 401)

    def test_seller_dashboard_includes_order_metrics(self):
        category = CategoryFactory(name="Tissus", slug="tissus")
        user = UserFactory(username="vendeuse")
        seller = SellerProfileFactory(user=user, display_name="Afi Boutique", phone="+2290190000000")
        ShopFactory(seller=seller, name="Afi Wax", whatsapp_phone="+2290190000000")
        product = ProductFactory(
            seller=seller,
            category=category,
            name="Pagne",
            slug="pagne",
            price_xof=5000,
            stock=5,
        )
        customer = UserFactory(username="client")
        order = OrderFactory(
            customer=customer,
            full_name="M. Client",
            phone="+2290191111111",
            email="client@example.com",
            address="Rue des Cocotiers",
            city="Cotonou",
            status=Order.Status.RECEIVED,
        )
        OrderItemFactory(order=order, product=product, quantity=2, unit_price_xof=5000)

        self.client.force_authenticate(user=user)
        response = self.client.get("/api/seller/dashboard/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["metrics"]["orders_today"], 1)
        self.assertEqual(response.data["metrics"]["pending_orders"], 1)

    def test_seller_orders_list_returns_only_their_orders(self):
        category = CategoryFactory(name="Tissus", slug="tissus")
        seller_user = UserFactory(username="vendeuse")
        seller = SellerProfileFactory(user=seller_user, display_name="Afi Boutique", phone="+2290190000000")
        ShopFactory(seller=seller, name="Afi Wax", whatsapp_phone="+2290190000000")
        product = ProductFactory(
            seller=seller,
            category=category,
            name="Pagne",
            slug="pagne",
            price_xof=5000,
            stock=5,
        )
        other_user = UserFactory(username="autre")
        other_seller = SellerProfileFactory(user=other_user, display_name="Autre Boutique", phone="+2290191000000")
        ShopFactory(seller=other_seller, name="Autre Shop", whatsapp_phone="+2290191000000")
        other_product = ProductFactory(
            seller=other_seller,
            category=category,
            name="Autre Pagne",
            slug="autre-pagne",
            price_xof=6000,
            stock=5,
        )

        customer = UserFactory(username="client")
        order = OrderFactory(
            customer=customer,
            full_name="M. Client",
            phone="+2290191111111",
            email="client@example.com",
            address="Rue des Cocotiers",
            city="Cotonou",
            status=Order.Status.RECEIVED,
        )
        OrderItemFactory(order=order, product=product, quantity=1, unit_price_xof=5000)

        other_order = OrderFactory(
            customer=customer,
            full_name="Mme Autre",
            phone="+2290192222222",
            email="autre@example.com",
            address="Rue des Palmiers",
            city="Porto-Novo",
            status=Order.Status.RECEIVED,
        )
        OrderItemFactory(order=other_order, product=other_product, quantity=1, unit_price_xof=6000)

        self.client.force_authenticate(user=seller_user)
        response = self.client.get("/api/seller/orders/")

        self.assertEqual(response.status_code, 200)
        results = response.data.get("results", response.data)
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["full_name"], "M. Client")
        self.assertEqual(results[0]["items"][0]["product_slug"], "pagne")

    def test_seller_can_update_order_status(self):
        category = CategoryFactory(name="Tissus", slug="tissus")
        seller_user = UserFactory(username="vendeuse")
        seller = SellerProfileFactory(user=seller_user, display_name="Afi Boutique", phone="+2290190000000")
        ShopFactory(seller=seller, name="Afi Wax", whatsapp_phone="+2290190000000")
        product = ProductFactory(
            seller=seller,
            category=category,
            name="Pagne",
            slug="pagne",
            price_xof=5000,
            stock=5,
        )
        customer = UserFactory(username="client")
        order = OrderFactory(
            customer=customer,
            full_name="M. Client",
            phone="+2290191111111",
            email="client@example.com",
            address="Rue des Cocotiers",
            city="Cotonou",
            status=Order.Status.RECEIVED,
        )
        OrderItemFactory(order=order, product=product, quantity=1, unit_price_xof=5000)

        self.client.force_authenticate(user=seller_user)
        response = self.client.patch(f"/api/seller/orders/{order.id}/", {"status": "prepared"}, format="json")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["status"], "prepared")
        order.refresh_from_db()
        self.assertEqual(order.status, Order.Status.PREPARED)
        self.assertIsNotNone(order.prepared_at)

    @mock.patch("apps.notifications.services.requests.post", side_effect=requests.exceptions.ConnectionError)
    def test_seller_can_cancel_received_order(self, mock_post):
        category = CategoryFactory(name="Tissus", slug="tissus")
        seller_user = UserFactory(username="vendeuse")
        seller = SellerProfileFactory(user=seller_user, display_name="Afi Boutique", phone="+2290190000000")
        ShopFactory(seller=seller, name="Afi Wax", whatsapp_phone="+2290190000000")
        product = ProductFactory(
            seller=seller,
            category=category,
            name="Pagne",
            slug="pagne",
            price_xof=5000,
            stock=5,
        )
        customer = UserFactory(username="client")
        order = OrderFactory(
            customer=customer,
            full_name="M. Client",
            phone="+2290191111111",
            email="client@example.com",
            address="Rue des Cocotiers",
            city="Cotonou",
            status=Order.Status.RECEIVED,
        )
        OrderItemFactory(order=order, product=product, quantity=2, unit_price_xof=5000)

        self.client.force_authenticate(user=seller_user)
        response = self.client.patch(
            f"/api/seller/orders/{order.id}/",
            {"status": "cancelled", "cancellation_reason": "Plus en stock"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        order.refresh_from_db()
        self.assertEqual(order.status, Order.Status.CANCELLED)
        self.assertEqual(order.cancellation_reason, "Plus en stock")
        self.assertIsNotNone(order.cancelled_at)

    @mock.patch("apps.notifications.services.requests.post", side_effect=requests.exceptions.ConnectionError)
    def test_cancellation_restores_stock(self, mock_post):
        category = CategoryFactory(name="Tissus", slug="tissus")
        seller_user = UserFactory(username="vendeuse")
        seller = SellerProfileFactory(user=seller_user, display_name="Afi Boutique", phone="+2290190000000")
        ShopFactory(seller=seller, name="Afi Wax", whatsapp_phone="+2290190000000")
        product = ProductFactory(
            seller=seller,
            category=category,
            name="Pagne",
            slug="pagne",
            price_xof=5000,
            stock=5,
        )
        customer = UserFactory(username="client")
        order = OrderFactory(
            customer=customer,
            full_name="M. Client",
            phone="+2290191111111",
            email="client@example.com",
            address="Rue des Cocotiers",
            city="Cotonou",
            status=Order.Status.RECEIVED,
        )
        OrderItemFactory(order=order, product=product, quantity=2, unit_price_xof=5000)

        self.client.force_authenticate(user=seller_user)
        response = self.client.patch(
            f"/api/seller/orders/{order.id}/",
            {"status": "cancelled"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        product.refresh_from_db()
        self.assertEqual(product.stock, 7)

    def test_cannot_cancel_delivered_order(self):
        category = CategoryFactory(name="Tissus", slug="tissus")
        seller_user = UserFactory(username="vendeuse")
        seller = SellerProfileFactory(user=seller_user, display_name="Afi Boutique", phone="+2290190000000")
        ShopFactory(seller=seller, name="Afi Wax", whatsapp_phone="+2290190000000")
        product = ProductFactory(
            seller=seller,
            category=category,
            name="Pagne",
            slug="pagne",
            price_xof=5000,
            stock=5,
        )
        customer = UserFactory(username="client")
        order = OrderFactory(
            customer=customer,
            full_name="M. Client",
            phone="+2290191111111",
            email="client@example.com",
            address="Rue des Cocotiers",
            city="Cotonou",
            status=Order.Status.DELIVERED,
        )
        OrderItemFactory(order=order, product=product, quantity=1, unit_price_xof=5000)

        self.client.force_authenticate(user=seller_user)
        response = self.client.patch(
            f"/api/seller/orders/{order.id}/",
            {"status": "cancelled"},
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        order.refresh_from_db()
        self.assertEqual(order.status, Order.Status.DELIVERED)

    def test_cannot_update_cancelled_order(self):
        category = CategoryFactory(name="Tissus", slug="tissus")
        seller_user = UserFactory(username="vendeuse")
        seller = SellerProfileFactory(user=seller_user, display_name="Afi Boutique", phone="+2290190000000")
        ShopFactory(seller=seller, name="Afi Wax", whatsapp_phone="+2290190000000")
        product = ProductFactory(
            seller=seller,
            category=category,
            name="Pagne",
            slug="pagne",
            price_xof=5000,
            stock=5,
        )
        customer = UserFactory(username="client")
        order = OrderFactory(
            customer=customer,
            full_name="M. Client",
            phone="+2290191111111",
            email="client@example.com",
            address="Rue des Cocotiers",
            city="Cotonou",
            status=Order.Status.CANCELLED,
        )
        OrderItemFactory(order=order, product=product, quantity=1, unit_price_xof=5000)

        self.client.force_authenticate(user=seller_user)
        response = self.client.patch(
            f"/api/seller/orders/{order.id}/",
            {"status": "prepared"},
            format="json",
        )

        self.assertEqual(response.status_code, 400)


class SellerAdminTests(TestCase):
    def setUp(self):
        self.admin = SuperUserFactory(username="seller-admin")
        self.client.force_login(self.admin)

    def test_sellerprofile_changelist(self):
        response = self.client.get("/admin/sellers/sellerprofile/")
        self.assertEqual(response.status_code, 200)

    def test_sellerprofile_add_form_readonly(self):
        # Lecture seule : le bouton « Ajouter » ne doit plus exister.
        response = self.client.get("/admin/sellers/sellerprofile/add/")
        self.assertEqual(response.status_code, 403)

    def test_sellerprofile_change_readonly(self):
        # Détail toujours consultable, mais sans bouton Enregistrer/Supprimer.
        profile = SellerProfileFactory()
        response = self.client.get(f"/admin/sellers/sellerprofile/{profile.pk}/change/")
        self.assertEqual(response.status_code, 200)
        self.assertNotContains(response, 'name="_save"')

    def test_shop_changelist(self):
        response = self.client.get("/admin/sellers/shop/")
        self.assertEqual(response.status_code, 200)

    def test_shop_add_form_disabled(self):
        # La création passe uniquement par « Créer boutique officielle ».
        response = self.client.get("/admin/sellers/shop/add/")
        self.assertEqual(response.status_code, 403)

    def test_official_creation_page_available(self):
        response = self.client.get("/admin/sellers/shop/create-official/")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Créer la boutique officielle")

    def test_official_creation_button_visible(self):
        response = self.client.get("/admin/sellers/shop/")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Créer boutique officielle")

    def test_official_creation_button_hidden_when_limit_reached(self):
        ShopFactory(name="Officielle Un", slug="officielle-un", is_official=True)
        ShopFactory(name="Officielle Deux", slug="officielle-deux", is_official=True)

        response = self.client.get("/admin/sellers/shop/")

        self.assertEqual(response.status_code, 200)
        self.assertNotContains(response, "Créer boutique officielle")

    def test_shop_change_form_is_read_only_except_publication(self):
        shop = ShopFactory()
        response = self.client.get(f"/admin/sellers/shop/{shop.pk}/change/")

        self.assertEqual(response.status_code, 200)
        # Seule la désactivation reste possible.
        self.assertContains(response, 'name="is_published"')
        self.assertContains(response, 'name="_save"')
        # Statut officiel et informations vendeur / boutique en lecture seule.
        self.assertNotContains(response, 'name="is_official"')
        self.assertNotContains(response, 'name="name"')
        self.assertNotContains(response, 'name="whatsapp_phone"')
        self.assertNotContains(response, 'name="seller"')
        self.assertNotContains(response, 'name="visible_on_main_store"')

    def test_shop_delete_still_disabled(self):
        # Pas de suppression : produits et commandes resteraient orphelins.
        shop = ShopFactory()
        response = self.client.get(f"/admin/sellers/shop/{shop.pk}/delete/")
        self.assertEqual(response.status_code, 403)

    def test_official_creation_form_creates_seller_and_business_shop(self):
        response = self.client.post(
            "/admin/sellers/shop/create-official/",
            {
                "username": "mere",
                "email": "mere@example.com",
                "password": "MotDePasse123",
                "display_name": "Maman",
                "phone": "+2290190000000",
                "city": "Cotonou",
                "shop_name": "Boutique Maman",
                "slug": "boutique-maman",
                "whatsapp_phone": "+2290190000000",
                "description": "Boutique officielle",
            },
        )

        self.assertEqual(response.status_code, 302)
        shop = Shop.objects.get(slug="boutique-maman")
        self.assertTrue(shop.is_official)
        self.assertTrue(shop.is_published)
        self.assertTrue(shop.visible_on_main_store)
        self.assertFalse(shop.seller.user.is_staff)
        self.assertEqual(shop.seller.display_name, "Maman")
        self.assertEqual(shop.seller.user.email, "mere@example.com")
        self.assertEqual(shop.seller.plan, SellerProfile.Plan.BUSINESS)
        # Aucune facturation : aucun abonnement n'est créé.
        self.assertFalse(SellerSubscription.objects.filter(seller=shop.seller).exists())

    def test_non_staff_cannot_access(self):
        user = UserFactory(username="regular-seller")
        self.client.force_login(user)
        response = self.client.get("/admin/sellers/shop/")
        self.assertEqual(response.status_code, 302)
        response = self.client.get("/admin/sellers/shop/create-official/")
        self.assertEqual(response.status_code, 302)

    def test_official_status_cannot_be_changed_from_admin(self):
        shop = ShopFactory()

        response = self.client.post(
            f"/admin/sellers/shop/{shop.pk}/change/",
            {"is_published": "on", "is_official": "on"},
        )

        self.assertEqual(response.status_code, 302)
        shop.refresh_from_db()
        self.assertFalse(shop.is_official)

    def test_no_admin_action_toggles_official_status(self):
        ShopFactory(name="Officielle Un", slug="officielle-un")
        response = self.client.get("/admin/sellers/shop/")

        self.assertEqual(response.status_code, 200)
        self.assertNotContains(response, "Marquer comme boutique officielle")
        self.assertNotContains(response, "Retirer le statut officiel")

    def test_third_official_shop_is_rejected_by_the_admin(self):
        ShopFactory(name="Officielle Un", slug="officielle-un", is_official=True)
        ShopFactory(name="Officielle Deux", slug="officielle-deux", is_official=True)

        response = self.client.post(
            "/admin/sellers/shop/create-official/",
            {
                "username": "officielle-trois",
                "email": "trois@example.com",
                "password": "MotDePasse123",
                "display_name": "Vendeur Trois",
                "phone": "+2290190000000",
                "city": "Cotonou",
                "shop_name": "Officielle Trois",
                "slug": "officielle-trois",
                "whatsapp_phone": "+2290190000000",
                "description": "",
            },
        )

        self.assertEqual(response.status_code, 302)
        self.assertFalse(Shop.objects.filter(slug="officielle-trois").exists())
        self.assertFalse(
            get_user_model().objects.filter(username="officielle-trois").exists()
        )


class ShopOfficialStatusTests(TestCase):
    """Plusieurs boutiques peuvent être officielles, exemptées des limites vendeur."""

    def setUp(self):
        self.category = CategoryFactory(name="Tissus", slug="tissus")

    def test_multiple_shops_can_be_official_simultaneously(self):
        seller_one = SellerProfileFactory(display_name="Vendeur Un", phone="+2290191000001")
        seller_two = SellerProfileFactory(display_name="Vendeur Deux", phone="+2290191000002")

        shop_one = ShopFactory(seller=seller_one, name="Officielle Un", slug="officielle-un", is_official=True)
        shop_two = ShopFactory(seller=seller_two, name="Officielle Deux", slug="officielle-deux", is_official=True)

        shop_one.refresh_from_db()
        shop_two.refresh_from_db()
        self.assertTrue(shop_one.is_official)
        self.assertTrue(shop_two.is_official)
        self.assertEqual(shop_one.seller.plan, SellerProfile.Plan.BUSINESS)
        self.assertEqual(shop_two.seller.plan, SellerProfile.Plan.BUSINESS)

    def test_third_official_shop_is_rejected_at_model_level(self):
        ShopFactory(name="Officielle Un", slug="officielle-un", is_official=True)
        ShopFactory(name="Officielle Deux", slug="officielle-deux", is_official=True)
        seller = SellerProfileFactory()

        with self.assertRaises(ValidationError):
            ShopFactory(
                seller=seller,
                name="Officielle Trois",
                slug="officielle-trois",
                is_official=True,
            )

    def test_official_seller_cannot_be_downgraded(self):
        seller = SellerProfileFactory(plan=SellerProfile.Plan.FREE)
        ShopFactory(seller=seller, name="Officielle", slug="officielle", is_official=True)

        seller.refresh_from_db()
        self.assertEqual(seller.plan, SellerProfile.Plan.BUSINESS)

        seller.plan = SellerProfile.Plan.FREE
        seller.save()

        seller.refresh_from_db()
        self.assertEqual(seller.plan, SellerProfile.Plan.BUSINESS)

    def test_official_shop_exempt_from_free_limits(self):
        from apps.sellers.limits import can_create_product, orders_quota_reached

        seller = SellerProfileFactory(plan=SellerProfile.Plan.FREE)
        ShopFactory(seller=seller, name="Officielle", slug="officielle", is_official=True)
        ProductFactory.create_batch(8, seller=seller, category=self.category)

        seller.refresh_from_db()
        self.assertTrue(can_create_product(seller))
        self.assertFalse(orders_quota_reached(seller))


class ShopPublicationTimestampTests(TestCase):
    def test_published_shop_gets_a_timestamp_on_creation(self):
        shop = ShopFactory()

        self.assertTrue(shop.is_published)
        self.assertIsNotNone(shop.published_at)

    def test_published_at_is_set_on_first_publication_and_preserved_on_republication(self):
        shop = ShopFactory(is_published=False)
        self.assertIsNone(shop.published_at)

        shop.is_published = True
        shop.save(update_fields=["is_published"])
        first_published_at = shop.published_at
        self.assertIsNotNone(first_published_at)

        shop.is_published = False
        shop.save(update_fields=["is_published"])
        shop.is_published = True
        shop.save(update_fields=["is_published"])
        shop.refresh_from_db()

        self.assertEqual(shop.published_at, first_published_at)


class SellerPlanLimitsTests(APITestCase):
    """Limites du plan gratuit : 50 produits actifs, 5 commandes/mois, vitrine principale."""

    def setUp(self):
        self.category = CategoryFactory(name="Tissus", slug="tissus")
        self.user = UserFactory(username="vendeuse")
        self.seller = SellerProfileFactory(user=self.user, display_name="Afi Boutique", phone="+2290190000000")
        self.shop = ShopFactory(seller=self.seller, name="Afi Wax", slug="afi-wax", whatsapp_phone="+2290190000000")
        self.client.force_authenticate(user=self.user)

    def _create_product_via_api(self, name="Pagne"):
        return self.client.post(
            "/api/seller/products/",
            {
                "name": name,
                "description": "Wax premium",
                "price_xof": 7000,
                "stock": 8,
                "category_id": self.category.id,
                "unit": "piece",
                "size": "UNIQUE",
                "is_active": True,
            },
            format="json",
        )

    def _create_orders_for_seller(self, count, status=Order.Status.RECEIVED):
        product = ProductFactory(seller=self.seller, category=self.category)
        for _ in range(count):
            order = OrderFactory(status=status)
            OrderItemFactory(order=order, product=product, quantity=1)
        return product

    # --- Attribution du plan à l'inscription ---------------------------------

    def test_register_assigns_free_plan_and_hides_shop_from_main_store(self):
        self.client.force_authenticate(user=None)
        payload = {
            "username": "nouveau",
            "password": "StrongPass123!",
            "password2": "StrongPass123!",
            "accept_terms": True,
            "display_name": "Nouvelle Boutique",
            "phone": "+2290195000000",
            "shop_name": "Nouvelle Shop",
            "shop_slug": "nouvelle-shop",
        }

        response = self.client.post("/api/seller/register/", payload, format="json")

        self.assertEqual(response.status_code, 201)
        seller = SellerProfile.objects.get(user__username="nouveau")
        self.assertEqual(seller.plan, SellerProfile.Plan.FREE)
        self.assertFalse(seller.shop.visible_on_main_store)

    # --- Limite produits -------------------------------------------------------

    def test_free_seller_blocked_at_limit(self):
        ProductFactory.create_batch(50, seller=self.seller, category=self.category)

        response = self._create_product_via_api()

        self.assertEqual(response.status_code, 400)
        self.assertIn("50 produits actifs", str(response.data))

    def test_archived_products_do_not_count_toward_limit(self):
        products = ProductFactory.create_batch(5, seller=self.seller, category=self.category)
        products[0].is_active = False
        products[0].save(update_fields=["is_active"])

        response = self._create_product_via_api()

        self.assertEqual(response.status_code, 201)

    def test_reactivation_blocked_at_limit(self):
        products = ProductFactory.create_batch(51, seller=self.seller, category=self.category)
        archived = products[0]
        archived.is_active = False
        archived.save(update_fields=["is_active"])

        response = self.client.patch(
            f"/api/seller/products/{archived.slug}/",
            {"is_active": True},
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        archived.refresh_from_db()
        self.assertFalse(archived.is_active)

    def test_paid_seller_can_exceed_product_limit(self):
        self.seller.plan = SellerProfile.Plan.PRO
        self.seller.save(update_fields=["plan"])
        ProductFactory.create_batch(10, seller=self.seller, category=self.category)

        response = self._create_product_via_api()

        self.assertEqual(response.status_code, 201)

    # --- Quota mensuel de commandes -------------------------------------------

    def test_free_shop_hidden_when_monthly_order_quota_reached(self):
        self._create_orders_for_seller(5)

        response = self.client.get("/api/public/shops/afi-wax/")

        self.assertEqual(response.status_code, 404)

    def test_free_shop_visible_below_monthly_quota(self):
        self._create_orders_for_seller(4)

        response = self.client.get("/api/public/shops/afi-wax/")

        self.assertEqual(response.status_code, 200)

    def test_cancelled_orders_do_not_count_toward_quota(self):
        self._create_orders_for_seller(5, status=Order.Status.CANCELLED)

        response = self.client.get("/api/public/shops/afi-wax/")

        self.assertEqual(response.status_code, 200)

    def test_paid_shop_not_hidden_by_quota(self):
        self.seller.plan = SellerProfile.Plan.PRO
        self.seller.save(update_fields=["plan"])
        self._create_orders_for_seller(5)

        response = self.client.get("/api/public/shops/afi-wax/")

        self.assertEqual(response.status_code, 200)

    def test_order_rejected_when_seller_quota_reached(self):
        product = self._create_orders_for_seller(5)
        customer = UserFactory(username="client")
        self.client.force_authenticate(user=customer)

        response = self.client.post(
            "/api/orders/",
            {
                "full_name": "Client Test",
                "phone": "+2290196000000",
                "address": "Cotonou",
                "items": [{"product_id": product.id, "quantity": 1}],
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("limite de commandes", str(response.data))

    def test_public_shop_product_detail_hidden_when_quota_reached(self):
        product = self._create_orders_for_seller(5)

        response = self.client.get(f"/api/public/shops/afi-wax/products/{product.slug}/")

        self.assertEqual(response.status_code, 404)

    # --- Exemption de la boutique entreprise -----------------------------------

    def test_main_store_shop_exempt_from_free_limits(self):
        self.shop.is_official = True
        self.shop.visible_on_main_store = True
        self.shop.save()
        self.seller.refresh_from_db()
        self.assertEqual(self.seller.plan, SellerProfile.Plan.BUSINESS)
        product = self._create_orders_for_seller(5)

        shop_response = self.client.get(f"/api/public/shops/{self.shop.slug}/")
        catalog_response = self.client.get("/api/products/")

        self.assertEqual(shop_response.status_code, 200)
        slugs = [item["slug"] for item in catalog_response.data["results"]]
        self.assertIn(product.slug, slugs)

    # --- Dashboard : bloc limits ----------------------------------------------

    def test_dashboard_exposes_free_plan_limits(self):
        ProductFactory.create_batch(3, seller=self.seller, category=self.category)
        self._create_orders_for_seller(2)

        response = self.client.get("/api/seller/dashboard/")

        self.assertEqual(response.status_code, 200)
        limits = response.data["seller"]["limits"]
        self.assertEqual(limits["plan"], "FREE")
        self.assertEqual(limits["max_products"], 50)
        self.assertEqual(limits["max_orders_per_month"], 5)
        self.assertEqual(limits["products_used"], 4)  # 3 + produit des commandes
        self.assertEqual(limits["orders_this_month"], 2)
        self.assertTrue(limits["public_shop_visible"])
        self.assertFalse(limits["can_appear_on_main_store"])

    # --- Matrice des fonctionnalités par offre --------------------------------

    def test_dashboard_exposes_features_matrix_for_free(self):
        response = self.client.get("/api/seller/dashboard/")

        self.assertEqual(response.status_code, 200)
        features = response.data["seller"]["limits"]["features"]
        self.assertFalse(features["essential_stats"])
        self.assertFalse(features["advanced_stats"])
        self.assertFalse(features["exports"])
        self.assertFalse(features["team"])
        self.assertFalse(features["promotions"])
        self.assertFalse(features["client_relaunch"])
        self.assertFalse(features["custom_domain"])
        self.assertFalse(features["online_payment"])
        self.assertFalse(features["multi_store"])
        self.assertFalse(features["priority_support"])

    def test_starter_plan_features(self):
        self.seller.plan = SellerProfile.Plan.STARTER
        self.seller.save(update_fields=["plan"])

        response = self.client.get("/api/seller/dashboard/")

        self.assertEqual(response.status_code, 200)
        features = response.data["seller"]["limits"]["features"]
        self.assertTrue(features["essential_stats"])
        self.assertTrue(features["online_payment"])
        self.assertFalse(features["advanced_stats"])
        self.assertFalse(features["exports"])
        self.assertFalse(features["team"])
        self.assertFalse(features["promotions"])
        self.assertFalse(features["client_relaunch"])
        self.assertFalse(features["custom_domain"])

    def test_pro_plan_features(self):
        self.seller.plan = SellerProfile.Plan.PRO
        self.seller.save(update_fields=["plan"])

        response = self.client.get("/api/seller/dashboard/")

        self.assertEqual(response.status_code, 200)
        features = response.data["seller"]["limits"]["features"]
        for feature in (
            "essential_stats",
            "advanced_stats",
            "exports",
            "team",
            "client_relaunch",
            "custom_domain",
            "online_payment",
        ):
            self.assertTrue(features[feature], feature)
        self.assertFalse(features["promotions"])
        self.assertFalse(features["multi_store"])
        self.assertFalse(features["priority_support"])

    def test_business_plan_features(self):
        self.seller.plan = SellerProfile.Plan.BUSINESS
        self.seller.save(update_fields=["plan"])

        response = self.client.get("/api/seller/dashboard/")

        self.assertEqual(response.status_code, 200)
        features = response.data["seller"]["limits"]["features"]
        self.assertTrue(features["multi_store"])
        self.assertTrue(features["priority_support"])
        self.assertTrue(features["advanced_stats"])
        self.assertTrue(features["exports"])
        self.assertTrue(features["promotions"])

    def test_main_store_exempt_from_feature_limits(self):
        self.shop.is_official = True
        self.shop.save()

        response = self.client.get("/api/seller/dashboard/")

        self.assertEqual(response.status_code, 200)
        features = response.data["seller"]["limits"]["features"]
        self.assertTrue(features["advanced_stats"])
        self.assertTrue(features["priority_support"])
        self.assertTrue(features["multi_store"])


class SellerDashboardPeriodTests(APITestCase):
    """Tests des query params period / date_from / date_to sur le dashboard vendeur."""

    def setUp(self):
        self.category = CategoryFactory(name="Tissus", slug="tissus")
        self.user = UserFactory(username="vendeuse")
        self.seller = SellerProfileFactory(user=self.user, display_name="Afi Boutique", phone="+2290190000000")
        self.shop = ShopFactory(seller=self.seller, name="Afi Wax", whatsapp_phone="+2290190000000")
        self.client.force_authenticate(user=self.user)

    def test_period_7_returns_7_days(self):
        response = self.client.get("/api/seller/dashboard/", {"period": "7"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["kpi"]["period_days"], 7)

    def test_period_90_returns_90_days(self):
        response = self.client.get("/api/seller/dashboard/", {"period": "90"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["kpi"]["period_days"], 90)

    def test_date_range_returns_correct_duration(self):
        response = self.client.get("/api/seller/dashboard/", {
            "date_from": "2026-01-01",
            "date_to": "2026-01-15",
        })
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["kpi"]["period_days"], 15)

    def test_kpi_changes_include_absolute_revenue_and_order_differences(self):
        product = ProductFactory(category=self.category, shop=self.shop, seller=self.seller, price_xof=6000)
        now = timezone.now()
        orders = [
            (5000, 8),
            (6000, 1),
            (6000, 2),
        ]
        for total, days_ago in orders:
            order = OrderFactory(
                customer=UserFactory(),
                total_xof=total,
                status=Order.Status.DELIVERED,
            )
            OrderItemFactory(order=order, product=product, quantity=1, unit_price_xof=total)
            Order.objects.filter(pk=order.pk).update(created_at=now - timedelta(days=days_ago))

        response = self.client.get("/api/seller/dashboard/", {"period": "7"})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["kpi"]["revenue_change_amount"], 7000)
        self.assertEqual(response.data["kpi"]["orders_change_count"], 1)
        self.assertEqual(response.data["top_products"][0]["revenue_change_amount"], 7000)
        self.assertEqual(response.data["top_products"][0]["revenue_change"], 140.0)
        self.assertEqual(response.data["category_breakdown"][0]["total_change_amount"], 7000)
        self.assertEqual(response.data["category_breakdown"][0]["total_change"], 140.0)

    def test_custom_range_compares_products_and_categories_to_previous_range(self):
        product = ProductFactory(category=self.category, shop=self.shop, seller=self.seller, price_xof=8000)
        now = timezone.now()
        current_created_at = now - timedelta(days=3)
        current_end = timezone.localtime(current_created_at).date()
        current_start = current_end - timedelta(days=2)

        for total, created_at in (
            (5000, now - timedelta(days=7)),
            (8000, current_created_at),
        ):
            order = OrderFactory(
                customer=UserFactory(),
                total_xof=total,
                status=Order.Status.DELIVERED,
            )
            OrderItemFactory(order=order, product=product, quantity=1, unit_price_xof=total)
            Order.objects.filter(pk=order.pk).update(created_at=created_at)

        response = self.client.get("/api/seller/dashboard/", {
            "date_from": current_start.isoformat(),
            "date_to": current_end.isoformat(),
        })

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["kpi"]["period_days"], 3)
        self.assertEqual(response.data["kpi"]["revenue"], 8000)
        self.assertEqual(response.data["top_products"][0]["revenue_change_amount"], 3000)
        self.assertEqual(response.data["category_breakdown"][0]["total_change_amount"], 3000)

    def test_period_365_returns_monthly_chart(self):
        product = ProductFactory(category=self.category, shop=self.shop, seller=self.seller, price_xof=5000)
        now = timezone.now()
        for days_ago in (0, 1, 40):
            order = OrderFactory(customer=UserFactory(), total_xof=5000, status=Order.Status.DELIVERED)
            OrderItemFactory(order=order, product=product, quantity=1, unit_price_xof=5000)
            Order.objects.filter(pk=order.pk).update(created_at=now - timedelta(days=days_ago))

        response = self.client.get("/api/seller/dashboard/", {"period": "365"})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["kpi"]["period_days"], 365)
        chart = response.data["sales_chart"]
        self.assertTrue(all(len(point["day"]) == 7 for point in chart))  # MM/YYYY
        self.assertEqual(sum(point["total"] for point in chart), 15000)
        self.assertLessEqual(len(chart), 3)

    def test_period_30_keeps_daily_chart(self):
        product = ProductFactory(category=self.category, shop=self.shop, seller=self.seller, price_xof=5000)
        order = OrderFactory(customer=UserFactory(), total_xof=5000, status=Order.Status.DELIVERED)
        OrderItemFactory(order=order, product=product, quantity=1, unit_price_xof=5000)

        response = self.client.get("/api/seller/dashboard/", {"period": "30"})

        self.assertEqual(len(response.data["sales_chart"][0]["day"]), 5)  # DD/MM

    def test_low_stock_includes_slug(self):
        product = ProductFactory(
            category=self.category, shop=self.shop, seller=self.seller, stock=1, is_active=True,
        )

        response = self.client.get("/api/seller/dashboard/")

        low = response.data["low_stock"]
        self.assertEqual(low[0]["slug"], product.slug)

    def test_products_metric_counts_active_only(self):
        ProductFactory(category=self.category, shop=self.shop, seller=self.seller, is_active=True)
        ProductFactory(category=self.category, shop=self.shop, seller=self.seller, is_active=False)

        response = self.client.get("/api/seller/dashboard/")

        self.assertEqual(response.data["metrics"]["products"], 1)

    def test_invalid_period_returns_400(self):
        response = self.client.get("/api/seller/dashboard/", {"period": "15"})
        self.assertEqual(response.status_code, 400)
        self.assertIn("detail", response.data)

    def test_date_from_without_date_to_returns_400(self):
        response = self.client.get("/api/seller/dashboard/", {"date_from": "2026-01-01"})
        self.assertEqual(response.status_code, 400)

    def test_date_to_without_date_from_returns_400(self):
        response = self.client.get("/api/seller/dashboard/", {"date_to": "2026-01-15"})
        self.assertEqual(response.status_code, 400)

    def test_date_from_after_date_to_returns_400(self):
        response = self.client.get("/api/seller/dashboard/", {
            "date_from": "2026-02-01",
            "date_to": "2026-01-01",
        })
        self.assertEqual(response.status_code, 400)

    def test_invalid_date_format_returns_400(self):
        response = self.client.get("/api/seller/dashboard/", {
            "date_from": "not-a-date",
            "date_to": "2026-01-15",
        })
        self.assertEqual(response.status_code, 400)

    def test_default_period_without_params(self):
        response = self.client.get("/api/seller/dashboard/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["kpi"]["period_days"], 30)


class SellerReportExportTests(APITestCase):
    """Export CSV des statistiques vendeur, réservé aux offres avec `exports`."""

    def setUp(self):
        self.user = UserFactory(username="report-seller")
        self.seller = SellerProfileFactory(
            user=self.user, display_name="Rapport Boutique", phone="+2290190000000"
        )
        self.shop = ShopFactory(
            seller=self.seller, name="Rapport Wax", whatsapp_phone="+2290190000000"
        )
        self.category = CategoryFactory(name="Tissus")
        self.product = ProductFactory(
            category=self.category, shop=self.shop, seller=self.seller,
            is_active=True, price_xof=5000,
        )
        order = OrderFactory(customer=UserFactory(), total_xof=5000, status=Order.Status.DELIVERED)
        OrderItemFactory(order=order, product=self.product, quantity=1, unit_price_xof=5000)
        self.client.force_authenticate(user=self.user)

    def test_export_requires_authentication(self):
        self.client.force_authenticate(user=None)
        response = self.client.get("/api/seller/reports/export/")
        self.assertEqual(response.status_code, 401)

    def test_export_forbidden_on_free_plan(self):
        response = self.client.get("/api/seller/reports/export/")
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.data["code"], "feature_not_included")
        self.assertEqual(response.data["feature"], "exports")
        self.assertEqual(response.data["required_plan"], "PRO")
        self.assertEqual(response.data["current_plan"], "FREE")
        self.assertIn("Pro", response.data["detail"])

    def test_export_forbidden_on_starter_plan(self):
        self.seller.plan = SellerProfile.Plan.STARTER
        self.seller.save(update_fields=["plan"])

        response = self.client.get("/api/seller/reports/export/")

        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.data["code"], "feature_not_included")
        self.assertEqual(response.data["current_plan"], "STARTER")

    def test_export_returns_csv_for_pro_plan(self):
        self.seller.plan = SellerProfile.Plan.PRO
        self.seller.save(update_fields=["plan"])

        response = self.client.get("/api/seller/reports/export/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "text/csv; charset=utf-8")
        body = response.content.decode()
        self.assertIn("Rapport de ventes", body)
        self.assertIn(self.product.name, body)

    def test_export_allowed_for_official_shop(self):
        self.shop.is_official = True
        self.shop.save(update_fields=["is_official"])

        response = self.client.get("/api/seller/reports/export/")

        self.assertEqual(response.status_code, 200)


class RequiredPlanForTests(SimpleTestCase):
    def test_required_plan_for(self):
        self.assertEqual(required_plan_for("exports"), "PRO")
        self.assertEqual(required_plan_for("promotions"), "BUSINESS")
        self.assertEqual(required_plan_for("online_payment"), "STARTER")
        self.assertEqual(required_plan_for("multi_store"), "BUSINESS")
        self.assertIsNone(required_plan_for("inconnue"))


class SellerShopAvatarTests(APITestCase):
    def _create_image(self, fmt="PNG", size=(100, 100), name="avatar.png"):
        from io import BytesIO
        from PIL import Image

        image = Image.new("RGB", size, color=(255, 0, 0))
        buffer = BytesIO()
        image.save(buffer, format=fmt)
        buffer.seek(0)
        return SimpleUploadedFile(name, buffer.read(), content_type=f"image/{fmt.lower()}")

    def _setup_seller(self):
        user = UserFactory(username="vendeuse")
        seller = SellerProfileFactory(user=user, display_name="Afi Boutique", phone="+2290190000000")
        shop = ShopFactory(seller=seller, name="Afi Wax", whatsapp_phone="+2290190000000")
        self.client.force_authenticate(user=user)
        return seller, shop

    def test_upload_avatar_updates_shop_image(self):
        seller, shop = self._setup_seller()
        image = self._create_image("PNG", name="avatar.png")

        response = self.client.patch("/api/seller/shop/avatar/", {"image": image}, format="multipart")

        self.assertEqual(response.status_code, 200)
        shop.refresh_from_db()
        self.assertTrue(shop.image)
        self.assertIn("image", response.data)
        self.assertTrue(bool(response.data["image"]))

    def test_upload_avatar_replaces_previous_file(self):
        from django.core.files.storage import default_storage

        seller, shop = self._setup_seller()
        first = self._create_image("PNG", name="first.png")
        self.client.patch("/api/seller/shop/avatar/", {"image": first}, format="multipart")
        shop.refresh_from_db()
        old_name = shop.image.name
        self.assertTrue(default_storage.exists(old_name))

        second = self._create_image("JPEG", name="second.jpg")
        response = self.client.patch("/api/seller/shop/avatar/", {"image": second}, format="multipart")

        self.assertEqual(response.status_code, 200)
        shop.refresh_from_db()
        self.assertNotEqual(shop.image.name, old_name)
        self.assertFalse(default_storage.exists(old_name))

    def test_upload_rejects_oversized_image(self):
        import os
        seller, shop = self._setup_seller()
        # Création d'une image PNG de plus de 5 Mo (données aléatoires peu compressibles).
        image = Image.frombytes("RGB", (2000, 2000), os.urandom(2000 * 2000 * 3))
        buffer = BytesIO()
        image.save(buffer, format="PNG")
        buffer.seek(0)
        image = SimpleUploadedFile("big.png", buffer.read(), content_type="image/png")
        self.assertGreater(image.size, 5 * 1024 * 1024)

        response = self.client.patch("/api/seller/shop/avatar/", {"image": image}, format="multipart")

        self.assertEqual(response.status_code, 400)
        self.assertIn("5 Mo", str(response.data["detail"]))

    def test_upload_rejects_invalid_format(self):
        seller, shop = self._setup_seller()
        invalid = SimpleUploadedFile("doc.txt", b"not an image", content_type="text/plain")

        response = self.client.patch("/api/seller/shop/avatar/", {"image": invalid}, format="multipart")

        self.assertEqual(response.status_code, 400)

    def test_delete_avatar_removes_image(self):
        from django.core.files.storage import default_storage

        seller, shop = self._setup_seller()
        image = self._create_image("PNG", name="avatar.png")
        self.client.patch("/api/seller/shop/avatar/", {"image": image}, format="multipart")
        shop.refresh_from_db()
        self.assertTrue(shop.image)
        old_name = shop.image.name

        response = self.client.delete("/api/seller/shop/avatar/")

        self.assertEqual(response.status_code, 200)
        shop.refresh_from_db()
        self.assertFalse(shop.image)
        self.assertFalse(default_storage.exists(old_name))

    def test_delete_avatar_without_image_returns_400(self):
        seller, shop = self._setup_seller()

        response = self.client.delete("/api/seller/shop/avatar/")

        self.assertEqual(response.status_code, 400)

    def test_anonymous_cannot_upload_avatar(self):
        response = self.client.patch("/api/seller/shop/avatar/", {}, format="multipart")
        self.assertEqual(response.status_code, 401)

    def test_public_shop_includes_avatar(self):
        user = UserFactory(username="vendeuse")
        seller = SellerProfileFactory(user=user, display_name="Afi Boutique", phone="+2290190000000")
        shop = ShopFactory(seller=seller, name="Afi Wax", whatsapp_phone="+2290190000000")
        image = self._create_image("PNG", name="avatar.png")
        self.client.force_authenticate(user=user)
        self.client.patch("/api/seller/shop/avatar/", {"image": image}, format="multipart")
        self.client.force_authenticate(user=None)

        response = self.client.get("/api/public/shops/afi-wax/")

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["image"])


class SellerSummaryTests(APITestCase):
    """Résumé de la coque vendeur : profil + commandes à traiter + non lues."""

    def setUp(self):
        self.user = UserFactory(username="summary-seller")
        self.seller = SellerProfileFactory(user=self.user, display_name="Résumé Boutique")
        self.shop = ShopFactory(seller=self.seller, name="Résumé Wax")
        self.product = ProductFactory(
            category=CategoryFactory(name="Pagnes"), shop=self.shop, seller=self.seller, price_xof=5000,
        )
        self.client.force_authenticate(user=self.user)

    def _order(self, status, product=None, items=1):
        order = OrderFactory(customer=UserFactory(), total_xof=5000, status=status)
        for _ in range(items):
            OrderItemFactory(order=order, product=product or self.product, quantity=1, unit_price_xof=5000)
        return order

    def test_requires_authentication(self):
        self.client.force_authenticate(user=None)
        self.assertEqual(self.client.get("/api/seller/summary/").status_code, 401)

    def test_404_without_seller_profile(self):
        self.client.force_authenticate(user=UserFactory())
        self.assertEqual(self.client.get("/api/seller/summary/").status_code, 404)

    def test_counts_only_received_orders_of_this_seller(self):
        self._order(Order.Status.RECEIVED, items=2)  # 2 lignes, compté une fois
        self._order(Order.Status.RECEIVED)
        self._order(Order.Status.PREPARED)
        self._order(Order.Status.DELIVERED)
        self._order(Order.Status.CANCELLED)
        other_seller = SellerProfileFactory(user=UserFactory())
        other_product = ProductFactory(
            category=CategoryFactory(name="Autre"), shop=ShopFactory(seller=other_seller, name="Autre"),
            seller=other_seller,
        )
        self._order(Order.Status.RECEIVED, product=other_product)

        response = self.client.get("/api/seller/summary/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["pending_orders"], 2)
        self.assertEqual(response.data["seller"]["display_name"], "Résumé Boutique")
        self.assertEqual(response.data["seller"]["shop"]["name"], "Résumé Wax")

    def test_unread_notifications_exclude_read_and_new_order(self):
        from apps.notifications.models import SellerNotification

        SellerNotification.objects.create(seller=self.seller, title="a", message="a")
        SellerNotification.objects.create(
            seller=self.seller, title="b", message="b",
            notification_type=SellerNotification.Type.LOW_STOCK,
        )
        SellerNotification.objects.create(seller=self.seller, title="lue", message="c", is_read=True)
        SellerNotification.objects.create(
            seller=self.seller, title="cmd", message="d",
            notification_type=SellerNotification.Type.NEW_ORDER,
        )
        other_seller = SellerProfileFactory(user=UserFactory())
        SellerNotification.objects.create(seller=other_seller, title="x", message="x")

        response = self.client.get("/api/seller/summary/")

        self.assertEqual(response.data["unread_notifications"], 2)

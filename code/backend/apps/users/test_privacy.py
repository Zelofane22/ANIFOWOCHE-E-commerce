"""Conformité au Livre V du Code du numérique : acceptation des CGU,
opposition aux relances, anonymisation et durées de conservation."""
from datetime import timedelta
from io import StringIO

from django.conf import settings
from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APITestCase

from apps.analytics.models import PageView
from apps.core.factories import OrderFactory, SellerProfileFactory, UserFactory
from apps.notifications.models import EmailOptOut, Notification
from apps.notifications.optout import make_unsubscribe_token, opt_out
from apps.orders.models import AbandonedCart
from apps.orders.services import send_abandoned_cart_reminders, sync_abandoned_cart
from apps.orders.test_abandoned_cart import _resend_success, make_cart, make_product

from .models import Address, LegalAcceptance, Profile
from .privacy import anonymize_user

REGISTER_URL = "/api/auth/register/"


def register_payload(**extra):
    payload = {
        "username": "awa",
        "email": "awa@example.com",
        "password": "SuperSecret123!",
        "password2": "SuperSecret123!",
        "accept_terms": True,
    }
    payload.update(extra)
    return payload


class RegistrationConsentTests(APITestCase):
    def test_register_requires_terms_acceptance(self):
        response = self.client.post(REGISTER_URL, register_payload(accept_terms=False), format="json")
        self.assertEqual(response.status_code, 400)
        self.assertIn("accept_terms", response.data)

        payload = register_payload()
        payload.pop("accept_terms")
        response = self.client.post(REGISTER_URL, payload, format="json")
        self.assertEqual(response.status_code, 400)

    def test_register_records_terms_version(self):
        response = self.client.post(REGISTER_URL, register_payload(), format="json")
        self.assertEqual(response.status_code, 201)
        acceptance = LegalAcceptance.objects.get(user__username="awa")
        self.assertEqual(acceptance.version, settings.LEGAL_TERMS_VERSION)
        self.assertFalse(EmailOptOut.objects.exists())

    def test_register_marketing_opt_out(self):
        response = self.client.post(REGISTER_URL, register_payload(marketing_opt_out=True), format="json")
        self.assertEqual(response.status_code, 201)
        record = EmailOptOut.objects.get(email="awa@example.com")
        self.assertEqual(record.source, EmailOptOut.Source.REGISTRATION)

    def test_seller_register_requires_terms_acceptance(self):
        payload = {
            "username": "vendeur",
            "password": "StrongPass123!",
            "password2": "StrongPass123!",
            "display_name": "Boutique",
            "phone": "+2290191000001",
            "shop_name": "Boutique Test",
        }
        response = self.client.post("/api/seller/register/", payload, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertIn("accept_terms", response.data)

        response = self.client.post("/api/seller/register/", {**payload, "accept_terms": True}, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertTrue(LegalAcceptance.objects.filter(user__username="vendeur").exists())


class UnsubscribeTests(APITestCase):
    def test_valid_token_opts_out_and_drops_active_carts(self):
        make_cart(email="client@example.com")
        response = self.client.post(
            "/api/notifications/unsubscribe/",
            {"token": make_unsubscribe_token("Client@Example.com")},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(EmailOptOut.objects.filter(email="client@example.com").exists())
        self.assertFalse(AbandonedCart.objects.filter(email="client@example.com").exists())
        self.assertNotIn("client@example.com", str(response.data))

    def test_invalid_token_is_refused(self):
        response = self.client.post("/api/notifications/unsubscribe/", {"token": "falsifie"}, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertFalse(EmailOptOut.objects.exists())


class AbandonedCartOptOutTests(TestCase):
    def test_reminder_contains_unsubscribe_link(self):
        make_cart(hours_ago=5)
        with _resend_success() as mock_post:
            self.assertEqual(send_abandoned_cart_reminders(), 1)
        html = mock_post.call_args.kwargs["json"]["html"]
        self.assertIn("/desinscription?token=", html)
        self.assertIn("/confidentialite", html)

    def test_opted_out_email_gets_no_reminder(self):
        cart = make_cart(hours_ago=5)
        EmailOptOut.objects.create(email="client@example.com")
        with _resend_success() as mock_post:
            self.assertEqual(send_abandoned_cart_reminders(), 0)
        mock_post.assert_not_called()
        cart.refresh_from_db()
        self.assertIsNone(cart.reminder_sent_at)
        self.assertFalse(Notification.objects.exists())

    def test_sync_ignores_opted_out_email(self):
        product = make_product()
        opt_out("client@example.com")
        cart = sync_abandoned_cart(
            email="client@example.com", items=[{"slug": product.slug, "quantity": 1}]
        )
        self.assertIsNone(cart)
        self.assertFalse(AbandonedCart.objects.exists())


class AnonymizationTests(TestCase):
    def make_client(self, **kwargs):
        user = UserFactory(email="client@example.com", first_name="Awa", last_name="Doe", **kwargs)
        Profile.objects.create(user=user, phone="+2290190000000")
        return user

    def test_anonymize_removes_identifying_data_but_keeps_orders(self):
        user = self.make_client()
        order = OrderFactory(customer=user)
        make_cart(email="client@example.com", customer=user)

        anonymize_user(user)

        user.refresh_from_db()
        self.assertEqual(user.username, f"supprime-{user.pk}")
        self.assertEqual((user.email, user.first_name, user.last_name), ("", "", ""))
        self.assertFalse(user.is_active)
        self.assertFalse(user.has_usable_password())
        self.assertEqual(user.profile.phone, "")
        self.assertFalse(Address.objects.filter(user=user).exists())
        self.assertFalse(AbandonedCart.objects.exists())
        order.refresh_from_db()
        self.assertEqual(order.customer, user)

    def test_sellers_are_not_anonymized_automatically(self):
        seller = SellerProfileFactory()
        with self.assertRaises(ValueError):
            anonymize_user(seller.user)


class PurgeCommandTests(TestCase):
    def setUp(self):
        old = timezone.now() - timedelta(days=settings.RETENTION_INACTIVE_ACCOUNT_DAYS + 1)
        self.inactive = UserFactory(email="old@example.com", last_login=old)
        self.never_logged = UserFactory(email="never@example.com")
        type(self.never_logged).objects.filter(pk=self.never_logged.pk).update(date_joined=old)
        self.active = UserFactory(email="recent@example.com", last_login=timezone.now())
        self.staff = UserFactory(is_staff=True, last_login=old)
        self.seller = SellerProfileFactory().user
        type(self.seller).objects.filter(pk=self.seller.pk).update(last_login=old)

        self.old_cart = make_cart(email="a@example.com", hours_ago=(settings.RETENTION_ABANDONED_CART_DAYS + 1) * 24)
        self.recent_cart = make_cart(email="b@example.com", product=make_product(slug="wax"), hours_ago=5)

        self.old_view = PageView.objects.create(path="/", session_key="s1")
        PageView.objects.filter(pk=self.old_view.pk).update(
            created_at=timezone.now() - timedelta(days=settings.RETENTION_PAGEVIEW_DAYS + 1)
        )
        self.recent_view = PageView.objects.create(path="/", session_key="s2")

    def test_dry_run_changes_nothing(self):
        out = StringIO()
        call_command("purge_personal_data", "--dry-run", stdout=out)
        self.assertIn("2 compte(s)", out.getvalue())
        self.inactive.refresh_from_db()
        self.assertEqual(self.inactive.email, "old@example.com")
        self.assertEqual(AbandonedCart.objects.count(), 2)
        self.assertEqual(PageView.objects.count(), 2)

    def test_purge_applies_retention_periods(self):
        call_command("purge_personal_data", stdout=StringIO())
        for user in (self.inactive, self.never_logged):
            user.refresh_from_db()
            self.assertTrue(user.username.startswith("supprime-"))
        for user in (self.active, self.staff, self.seller):
            user.refresh_from_db()
            self.assertFalse(user.username.startswith("supprime-"))
        self.assertEqual(list(AbandonedCart.objects.all()), [self.recent_cart])
        self.assertEqual(list(PageView.objects.all()), [self.recent_view])

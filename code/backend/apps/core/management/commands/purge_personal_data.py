"""Applique les durées de conservation annoncées dans la politique de
confidentialité (Code du numérique, art. 383-6° et 433).

À exécuter quotidiennement (cron), comme ``send_abandoned_cart_reminders`` :

- comptes clients sans connexion depuis RETENTION_INACTIVE_ACCOUNT_DAYS
  (3 ans par défaut) : anonymisés (les commandes restent conservées pour les
  obligations comptables) ;
- paniers abandonnés sans activité depuis RETENTION_ABANDONED_CART_DAYS
  (90 jours) : supprimés ;
- vues de pages (mesure d'audience anonyme) plus anciennes que
  RETENTION_PAGEVIEW_DAYS (12 mois) : supprimées.

``--dry-run`` affiche les volumes concernés sans rien modifier.
"""
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db.models import Q
from django.utils import timezone

from apps.analytics.models import PageView
from apps.orders.models import AbandonedCart
from apps.users.privacy import ANONYMIZED_PREFIX, anonymize_user


def inactive_clients(now):
    """Comptes clients (hors personnel et vendeurs) inactifs au-delà du délai."""
    cutoff = now - timedelta(days=settings.RETENTION_INACTIVE_ACCOUNT_DAYS)
    return (
        get_user_model()
        .objects.filter(is_staff=False, is_superuser=False, seller_profile__isnull=True)
        .exclude(username__startswith=ANONYMIZED_PREFIX)
        .filter(Q(last_login__lt=cutoff) | Q(last_login__isnull=True, date_joined__lt=cutoff))
    )


class Command(BaseCommand):
    help = "Supprime ou anonymise les données personnelles dont la durée de conservation est échue."

    def add_arguments(self, parser):
        parser.add_argument("--dry-run", action="store_true", help="Compte sans modifier.")

    def handle(self, *args, dry_run=False, **options):
        now = timezone.now()
        users = inactive_clients(now)
        carts = AbandonedCart.objects.filter(
            updated_at__lt=now - timedelta(days=settings.RETENTION_ABANDONED_CART_DAYS)
        )
        pageviews = PageView.objects.filter(created_at__lt=now - timedelta(days=settings.RETENTION_PAGEVIEW_DAYS))

        if dry_run:
            self.stdout.write(
                f"[dry-run] {users.count()} compte(s) à anonymiser, {carts.count()} panier(s) abandonné(s) "
                f"et {pageviews.count()} vue(s) de page à supprimer."
            )
            return

        anonymized = 0
        for user in users.iterator():
            anonymize_user(user)
            anonymized += 1
        carts_deleted, _ = carts.delete()
        pageviews_deleted, _ = pageviews.delete()
        self.stdout.write(
            self.style.SUCCESS(
                f"{anonymized} compte(s) anonymisé(s), {carts_deleted} panier(s) abandonné(s) "
                f"et {pageviews_deleted} vue(s) de page supprimé(s)."
            )
        )

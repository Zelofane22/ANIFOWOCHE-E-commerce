"""Outils de conformité au Livre V du Code du numérique (protection des
données à caractère personnel) côté comptes utilisateurs :

- preuve de l'acceptation des CGU / politique de confidentialité (art. 390) ;
- anonymisation d'un compte (droit à l'effacement art. 441, durée de
  conservation art. 433) sans toucher aux commandes, qui portent leur propre
  copie des coordonnées et restent conservées pour les obligations comptables.
"""
from django.conf import settings
from django.db import transaction
from rest_framework import serializers

from .models import Address, LegalAcceptance, Profile

ANONYMIZED_PREFIX = "supprime-"


def validate_accept_terms(value):
    """Refuse l'inscription si les CGU et la politique ne sont pas acceptées."""
    if value is not True:
        raise serializers.ValidationError(
            "Vous devez accepter les conditions générales et la politique de confidentialité."
        )
    return value


def record_legal_acceptance(user):
    """Conserve la version des documents légaux acceptée par l'utilisateur."""
    return LegalAcceptance.objects.create(user=user, version=settings.LEGAL_TERMS_VERSION)


def is_anonymized(user):
    return user.username.startswith(ANONYMIZED_PREFIX)


@transaction.atomic
def anonymize_user(user):
    """Efface les données d'identification d'un compte client.

    Le compte est désactivé et ses données directement identifiantes (nom,
    email, téléphone, adresses, liste d'envies, paniers abandonnés) sont
    supprimées. Les commandes sont conservées (obligation comptable) : leur
    lien vers le compte passe par une clé étrangère qui reste valide mais ne
    désigne plus qu'un compte anonyme. Les comptes vendeurs et le personnel
    sont exclus : leur suppression suit une procédure manuelle (boutique,
    abonnements, factures)."""
    if user.is_staff or user.is_superuser or hasattr(user, "seller_profile"):
        raise ValueError("Seuls les comptes clients peuvent être anonymisés automatiquement.")
    if is_anonymized(user):
        return user

    from apps.orders.models import AbandonedCart  # Import local : évite les cycles users ↔ orders.
    from apps.wishlist.models import WishlistItem

    AbandonedCart.objects.filter(customer=user).delete()
    if user.email:
        AbandonedCart.objects.filter(email__iexact=user.email).delete()
    WishlistItem.objects.filter(user=user).delete()
    Address.objects.filter(user=user).delete()
    Profile.objects.filter(user=user).update(phone="")

    user.username = f"{ANONYMIZED_PREFIX}{user.pk}"
    user.email = ""
    user.first_name = ""
    user.last_name = ""
    user.is_active = False
    user.set_unusable_password()
    user.save()
    return user

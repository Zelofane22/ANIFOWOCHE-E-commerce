"""Droit d'opposition aux relances commerciales par email.

Code du numérique (Bénin), art. 333 : la prospection sans consentement
préalable n'est admise que si le destinataire peut s'y opposer sans frais au
moment de la collecte et dans chaque message. Ce module centralise :

- le jeton signé placé dans le lien de désinscription de chaque relance ;
- l'enregistrement de l'opposition (et la suppression des paniers abandonnés
  devenus sans objet) ;
- le contrôle avant tout envoi commercial.
"""
from django.conf import settings
from django.core import signing

from .models import EmailOptOut

_SALT = "notifications.marketing-unsubscribe"


def _normalize(email):
    return (email or "").strip().lower()


def make_unsubscribe_token(email):
    """Jeton signé (sans expiration) identifiant l'email à désinscrire."""
    return signing.dumps(_normalize(email), salt=_SALT)


def read_unsubscribe_token(token):
    """Retourne l'email porté par le jeton, ou None s'il est invalide."""
    try:
        return signing.loads(token, salt=_SALT)
    except (signing.BadSignature, TypeError):
        return None


def unsubscribe_url(email):
    """Lien frontend de désinscription à insérer dans chaque relance."""
    base = settings.FRONTEND_BASE_URL.rstrip("/")
    return f"{base}/desinscription?token={make_unsubscribe_token(email)}"


def is_opted_out(email):
    email = _normalize(email)
    return bool(email) and EmailOptOut.objects.filter(email=email).exists()


def opt_out(email, source=EmailOptOut.Source.UNSUBSCRIBE_LINK):
    """Enregistre l'opposition (idempotent) et supprime les paniers abandonnés
    actifs de cet email, conservés uniquement pour la relance."""
    from apps.orders.models import AbandonedCart  # Import local : évite le cycle notifications ↔ orders.

    email = _normalize(email)
    if not email:
        return None
    record, _ = EmailOptOut.objects.get_or_create(email=email, defaults={"source": source})
    AbandonedCart.objects.filter(email__iexact=email, status=AbandonedCart.Status.ACTIVE).delete()
    return record

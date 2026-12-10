from decimal import Decimal, ROUND_HALF_UP

from django.db import models

from apps.core.models import SingletonModel
from apps.orders.models import Order


FEDAPAY_FEE_RATE_PERCENT = Decimal("1.8")
ANIFOWOCHE_COMMISSION_RATE_PERCENT = Decimal("1.0")


def _percentage_amount_xof(amount_xof, rate_percent):
    return int(
        (Decimal(amount_xof) * rate_percent / Decimal("100")).quantize(
            Decimal("1"), rounding=ROUND_HALF_UP
        )
    )


class PaymentSettings(SingletonModel):
    """Bascules admin (Sprint 6) sur le paiement en ligne : couper un moyen de
    paiement précis, ou le paiement en ligne dans son ensemble (repli
    implicite sur le paiement à la livraison, une commande existe déjà sans
    Payment associé). Toute désactivation passe par une SettingChangeRequest
    (justification + validation superadmin) — voir apps.core.services."""

    online_payment_enabled = models.BooleanField(
        default=True, help_text="Si désactivé, aucun paiement en ligne ne peut être initié (repli commande à la livraison)."
    )
    mtn_enabled = models.BooleanField(default=True, help_text="Autoriser le paiement par MTN Mobile Money.")
    moov_enabled = models.BooleanField(default=True, help_text="Autoriser le paiement par Moov Money.")
    card_enabled = models.BooleanField(default=True, help_text="Autoriser le paiement par carte bancaire.")

    class Meta:
        verbose_name = "Réglages paiement"
        verbose_name_plural = "Réglages paiement"

    def __str__(self):
        return "Réglages paiement"

    @property
    def mobile_money_enabled(self):
        # Au moins un opérateur de mobile money est activé.
        return self.mtn_enabled or self.moov_enabled

    @property
    def mobile_money_available(self):
        # Le mobile money est proposable si le paiement en ligne est actif et un opérateur activé.
        return self.online_payment_enabled and self.mobile_money_enabled

    @property
    def card_available(self):
        # La carte est proposable si le paiement en ligne est actif et la carte activée.
        return self.online_payment_enabled and self.card_enabled

    @property
    def cash_on_delivery_enabled(self):
        # Le paiement à la livraison est toujours disponible.
        return True

    def is_method_enabled(self, method):
        # Vérifie si un moyen de paiement précis est activé (ou COD, toujours actif).
        if method == Payment.Method.CASH_ON_DELIVERY:
            return self.cash_on_delivery_enabled
        return {
            Payment.Method.MTN: self.mtn_enabled,
            Payment.Method.MOOV: self.moov_enabled,
            Payment.Method.CARD: self.card_enabled,
        }.get(method, False)


class Payment(models.Model):
    class Provider(models.TextChoices):
        FEDAPAY = "fedapay", "FedaPay"
        CASH_ON_DELIVERY = "cash_on_delivery", "Paiement à la livraison"

    class Method(models.TextChoices):
        MTN = "mtn", "MTN Mobile Money"
        MOOV = "moov", "Moov Money"
        CARD = "card", "Carte bancaire"
        CASH_ON_DELIVERY = "cash_on_delivery", "Paiement à la livraison"

    class Status(models.TextChoices):
        PENDING = "pending", "En attente"
        APPROVED = "approved", "Approuvé"
        DECLINED = "declined", "Refusé"
        CANCELED = "canceled", "Annulé"
        FAILED = "failed", "Échec d'initialisation"

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="payments")
    provider = models.CharField(max_length=20, choices=Provider.choices, default=Provider.FEDAPAY)
    method = models.CharField(max_length=20, choices=Method.choices)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    amount_xof = models.PositiveIntegerField()
    fedapay_fee_rate_percent = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,
        default=FEDAPAY_FEE_RATE_PERCENT,
        editable=False,
        verbose_name="Taux FedaPay (%)",
        help_text="Taux FedaPay figé à la création du paiement, pour conserver l'estimation historique.",
    )
    anifowoche_commission_rate_percent = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,
        default=ANIFOWOCHE_COMMISSION_RATE_PERCENT,
        editable=False,
        verbose_name="Taux ANIFOWOCHE (%)",
        help_text="Taux de commission suivi à titre indicatif, figé à la création du paiement.",
    )
    fedapay_transaction_id = models.CharField(max_length=100, blank=True)
    payment_url = models.URLField(blank=True)
    last_webhook_payload = models.JSONField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        # Représentation lisible : paiement, commande associée et statut.
        return f"Paiement #{self.pk} — commande #{self.order_id} ({self.status})"

    @property
    def estimated_fedapay_fee_xof(self):
        if self.provider != self.Provider.FEDAPAY or self.status != self.Status.APPROVED:
            return 0
        if self.fedapay_fee_rate_percent is None:
            return None
        return _percentage_amount_xof(self.amount_xof, self.fedapay_fee_rate_percent)

    @property
    def potential_anifowoche_commission_xof(self):
        if self.provider != self.Provider.FEDAPAY or self.status != self.Status.APPROVED:
            return 0
        if self.anifowoche_commission_rate_percent is None:
            return None
        return _percentage_amount_xof(self.amount_xof, self.anifowoche_commission_rate_percent)

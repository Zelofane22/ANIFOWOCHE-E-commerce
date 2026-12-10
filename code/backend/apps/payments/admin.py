from unfold.admin import ModelAdmin

from django.contrib import admin
from django.shortcuts import redirect
from django.urls import reverse

from apps.core.admin_mixins import ReadOnlyAdminMixin

from .models import Payment, PaymentSettings


@admin.register(Payment)
class PaymentAdmin(ReadOnlyAdminMixin, ModelAdmin):
    """Consultation seule : les paiements de commande sont suivis et relancés
    par les vendeurs depuis leur espace seller. L'admin ne relance plus."""

    list_display = [
        "id",
        "order",
        "provider",
        "method",
        "status",
        "amount_xof",
        "fedapay_fee_rate",
        "anifowoche_commission_rate",
        "estimated_fedapay_fee",
        "potential_anifowoche_commission",
        "created_at",
    ]
    list_filter = ["provider", "method", "status"]
    search_fields = ["order__full_name", "fedapay_transaction_id"]
    readonly_fields = ["last_webhook_payload"]
    date_hierarchy = "created_at"
    ordering = ["-created_at"]

    @admin.display(description="Taux FedaPay (%)")
    def fedapay_fee_rate(self, obj):
        if obj.provider != Payment.Provider.FEDAPAY or obj.fedapay_fee_rate_percent is None:
            return "—"
        return obj.fedapay_fee_rate_percent

    @admin.display(description="Taux ANIFOWOCHE (%)")
    def anifowoche_commission_rate(self, obj):
        if obj.provider != Payment.Provider.FEDAPAY or obj.anifowoche_commission_rate_percent is None:
            return "—"
        return obj.anifowoche_commission_rate_percent

    @admin.display(description="Frais FedaPay estimés (XOF)")
    def estimated_fedapay_fee(self, obj):
        if obj.provider != Payment.Provider.FEDAPAY or obj.status != Payment.Status.APPROVED:
            return "—"
        estimate = obj.estimated_fedapay_fee_xof
        return estimate if estimate is not None else "—"

    @admin.display(description="Commission ANIFOWOCHE potentielle (XOF)")
    def potential_anifowoche_commission(self, obj):
        if obj.provider != Payment.Provider.FEDAPAY or obj.status != Payment.Status.APPROVED:
            return "—"
        estimate = obj.potential_anifowoche_commission_xof
        return estimate if estimate is not None else "—"


@admin.register(PaymentSettings)
class PaymentSettingsAdmin(ModelAdmin):
    """Lecture seule (état actuel des moyens de paiement) : toute modification
    passe obligatoirement par une SettingChangeRequest justifiée (voir
    apps.core.admin.SettingChangeRequestAdmin) — même un superuser ne modifie
    pas ce singleton directement, pour garder une trace de justification
    systématique de chaque coupure de moyen de paiement."""

    list_display = ["online_payment_enabled", "mtn_enabled", "moov_enabled", "card_enabled"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    def changelist_view(self, request, extra_context=None):
        obj = PaymentSettings.get_solo()
        return redirect(reverse("admin:payments_paymentsettings_change", args=[obj.pk]))

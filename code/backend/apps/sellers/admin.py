from unfold.admin import ModelAdmin

from django.contrib import admin

from .models import SellerProfile, Shop, SellerSubscription


@admin.register(SellerProfile)
class SellerProfileAdmin(ModelAdmin):
    """Lecture seule : ces données appartiennent au vendeur (gérées via /seller/*),
    l'admin boutique ne doit pas pouvoir les modifier."""

    list_display = ["display_name", "phone", "city", "plan", "user", "created_at"]
    list_filter = ["plan", "city"]
    search_fields = ["display_name", "phone", "user__username", "user__email"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Shop)
class ShopAdmin(ModelAdmin):
    """Création et édition réservées au backoffice admin.

    Les boutiques officielles sont créées ici : cocher ``is_official`` promeut
    automatiquement le vendeur au plan BUSINESS (``Shop.save``) et le rend
    exempté de toute facturation. La suppression reste désactivée pour ne pas
    orpheliner produits et commandes.
    """

    list_display = ["name", "seller", "whatsapp_phone", "city", "is_published", "is_official", "visible_on_main_store", "created_at"]
    list_select_related = ["seller"]
    list_filter = ["is_published", "is_official", "visible_on_main_store", "city"]
    search_fields = ["name", "slug", "whatsapp_phone"]
    prepopulated_fields = {"slug": ("name",)}
    filter_horizontal = ["delivery_zones"]
    actions = ["set_as_official", "remove_official_status"]

    def has_delete_permission(self, request, obj=None):
        return False

    def has_action_permission(self, request, obj=None):
        return request.user.is_superuser

    @admin.action(description="Marquer comme boutique officielle")
    def set_as_official(self, request, queryset):
        for shop in queryset:
            shop.is_official = True
            shop.save(update_fields=["is_official"])
        self.message_user(
            request,
            f"{queryset.count()} boutique(s) marquée(s) comme officielle(s) : "
            + ", ".join(shop.name for shop in queryset)
            + ".",
        )

    @admin.action(description="Retirer le statut officiel")
    def remove_official_status(self, request, queryset):
        for shop in queryset:
            shop.is_official = False
            shop.save(update_fields=["is_official"])
        self.message_user(
            request,
            f"{queryset.count()} boutique(s) retirée(s) du statut officiel : "
            + ", ".join(shop.name for shop in queryset)
            + ".",
        )


@admin.register(SellerSubscription)
class SellerSubscriptionAdmin(ModelAdmin):
    list_display = ["seller", "plan", "amount_xof", "status", "starts_at", "ends_at", "created_at"]
    list_filter = ["status", "plan", "provider"]
    search_fields = ["seller__display_name", "fedapay_transaction_id"]
    readonly_fields = ["last_webhook_payload"]
    list_select_related = ["seller"]
    date_hierarchy = "created_at"
    ordering = ["-created_at"]

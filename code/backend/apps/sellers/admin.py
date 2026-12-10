from django import forms
from django.contrib import admin, messages
from django.contrib.auth import get_user_model
from django.core.exceptions import PermissionDenied, ValidationError
from django.db import transaction
from django.shortcuts import redirect, render
from django.urls import path
from unfold.admin import ModelAdmin

from apps.users.backends import validate_benin_phone

from .models import MAX_OFFICIAL_SHOPS, SellerProfile, Shop, SellerSubscription

INPUT_CLASS = (
    "w-full rounded-default border border-base-200 bg-white px-3 py-2 text-sm "
    "dark:border-base-800 dark:bg-base-900 dark:text-base-100"
)


class OfficialShopCreationForm(forms.Form):
    """Création d'une boutique officielle : compte vendeur, profil et boutique.

    La boutique est créée une seule fois depuis le backoffice. Le statut
    ``is_official`` n'est plus modifiable ensuite (voir ``ShopAdmin``).
    """

    username = forms.CharField(
        max_length=150,
        label="Identifiant du compte",
        widget=forms.TextInput(attrs={"class": INPUT_CLASS}),
    )
    email = forms.EmailField(
        required=False,
        label="Email",
        widget=forms.EmailInput(attrs={"class": INPUT_CLASS}),
    )
    password = forms.CharField(
        min_length=8,
        label="Mot de passe",
        widget=forms.PasswordInput(attrs={"class": INPUT_CLASS}),
    )
    display_name = forms.CharField(
        max_length=150,
        label="Nom du vendeur",
        widget=forms.TextInput(attrs={"class": INPUT_CLASS}),
    )
    phone = forms.CharField(
        max_length=30,
        label="Téléphone",
        widget=forms.TextInput(attrs={"class": INPUT_CLASS}),
    )
    city = forms.CharField(
        max_length=100,
        required=False,
        label="Ville",
        widget=forms.TextInput(attrs={"class": INPUT_CLASS}),
    )
    shop_name = forms.CharField(
        max_length=150,
        label="Nom de la boutique",
        widget=forms.TextInput(attrs={"class": INPUT_CLASS}),
    )
    slug = forms.SlugField(
        max_length=180,
        required=False,
        label="Lien de la boutique",
        widget=forms.TextInput(attrs={"class": INPUT_CLASS}),
    )
    whatsapp_phone = forms.CharField(
        max_length=30,
        label="WhatsApp de la boutique",
        widget=forms.TextInput(attrs={"class": INPUT_CLASS}),
    )
    description = forms.CharField(
        required=False,
        label="Description",
        widget=forms.Textarea(attrs={"class": INPUT_CLASS, "rows": 3}),
    )

    def clean_username(self):
        # Unicité du nom d'utilisateur (insensible à la casse).
        value = self.cleaned_data["username"].strip()
        if get_user_model().objects.filter(username__iexact=value).exists():
            raise ValidationError("Ce nom d'utilisateur est déjà utilisé.")
        return value

    def clean_email(self):
        # Unicité de l'adresse email si fournie.
        value = (self.cleaned_data.get("email") or "").strip()
        if value and get_user_model().objects.filter(email__iexact=value).exists():
            raise ValidationError("Un compte existe déjà avec cet email.")
        return value

    def clean_phone(self):
        return validate_benin_phone(self.cleaned_data["phone"])

    def clean_whatsapp_phone(self):
        return validate_benin_phone(self.cleaned_data["whatsapp_phone"])

    def clean_slug(self):
        # Slug de boutique normalisé et unique.
        value = (self.cleaned_data.get("slug") or "").strip().lower()
        if value and Shop.objects.filter(slug=value).exists():
            raise ValidationError("Ce lien boutique est déjà utilisé.")
        return value

    def clean(self):
        cleaned_data = super().clean()
        if Shop.objects.filter(is_official=True).count() >= MAX_OFFICIAL_SHOPS:
            raise ValidationError("Seules deux boutiques peuvent être officielles.")
        return cleaned_data

    @transaction.atomic
    def save(self):
        """Crée le compte vendeur, son profil (plan BUSINESS) puis la boutique."""
        data = self.cleaned_data
        user = get_user_model().objects.create_user(
            username=data["username"],
            email=data["email"],
            password=data["password"],
        )
        seller = SellerProfile.objects.create(
            user=user,
            display_name=data["display_name"],
            phone=data["phone"],
            city=data["city"],
            plan=SellerProfile.Plan.BUSINESS,
        )
        return Shop.objects.create(
            seller=seller,
            name=data["shop_name"],
            slug=data["slug"],
            whatsapp_phone=data["whatsapp_phone"],
            city=data["city"],
            description=data["description"],
            is_official=True,
            is_published=True,
            visible_on_main_store=True,
        )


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
    """Création unique depuis le backoffice ; informations en lecture seule.

    - Création : la seule voie est le bouton « Créer boutique officielle »
      (deux boutiques officielles maximum). Le compte vendeur, le profil
      (plan BUSINESS) et la boutique sont créés en une fois.
    - Modification : le statut officiel et toutes les informations vendeur /
      boutique sont en lecture seule ; seule ``is_published`` reste modifiable,
      pour désactiver une boutique officielle.
    - Suppression : désactivée (produits et commandes resteraient orphelins).
    """

    list_display = ["name", "seller", "whatsapp_phone", "city", "is_published", "is_official", "visible_on_main_store", "created_at"]
    list_select_related = ["seller"]
    list_filter = ["is_published", "is_official", "visible_on_main_store", "city"]
    search_fields = ["name", "slug", "whatsapp_phone"]
    prepopulated_fields = {"slug": ("name",)}
    filter_horizontal = ["delivery_zones"]
    list_before_template = "admin/sellers/shop/official_creation_banner.html"

    def has_add_permission(self, request):
        # La création d'une boutique passe uniquement par le formulaire officiel.
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    def get_readonly_fields(self, request, obj=None):
        # Boutique existante : informations en lecture seule, seule la
        # désactivation (is_published) reste possible.
        names = [field.name for field in Shop._meta.fields]
        names += [field.name for field in Shop._meta.many_to_many]
        return [name for name in names if name != "is_published"]

    def get_prepopulated_fields(self, request, obj=None):
        # Le slug est en lecture seule en modification : pas de pré-remplissage.
        return {}

    def changelist_view(self, request, extra_context=None):
        extra_context = {
            **(extra_context or {}),
            "official_creation_allowed": (
                request.user.is_superuser
                and Shop.objects.filter(is_official=True).count() < MAX_OFFICIAL_SHOPS
            ),
        }
        return super().changelist_view(request, extra_context=extra_context)

    def get_urls(self):
        custom_urls = [
            path(
                "create-official/",
                self.admin_site.admin_view(self.create_official_view),
                name="sellers_shop_create_official",
            ),
        ]
        return custom_urls + super().get_urls()

    def create_official_view(self, request):
        # Réservé au superuser : création d'une boutique officielle (unique).
        if not request.user.is_superuser:
            raise PermissionDenied

        if Shop.objects.filter(is_official=True).count() >= MAX_OFFICIAL_SHOPS:
            self.message_user(
                request,
                "Seules deux boutiques peuvent être officielles.",
                messages.ERROR,
            )
            return redirect("admin:sellers_shop_changelist")

        if request.method == "POST":
            form = OfficialShopCreationForm(request.POST)
            if form.is_valid():
                shop = form.save()
                self.message_user(
                    request,
                    f"Boutique officielle « {shop.name} » créée : plan Business, "
                    "aucune facturation.",
                    messages.SUCCESS,
                )
                return redirect("admin:sellers_shop_changelist")
        else:
            form = OfficialShopCreationForm()

        context = {
            **self.admin_site.each_context(request),
            "title": "Créer une boutique officielle",
            "form": form,
            "opts": self.model._meta,
            "official_shop_limit": MAX_OFFICIAL_SHOPS,
        }
        return render(request, "admin/sellers/shop/create_official.html", context)


@admin.register(SellerSubscription)
class SellerSubscriptionAdmin(ModelAdmin):
    list_display = ["seller", "plan", "amount_xof", "status", "starts_at", "ends_at", "created_at"]
    list_filter = ["status", "plan", "provider"]
    search_fields = ["seller__display_name", "fedapay_transaction_id"]
    readonly_fields = ["last_webhook_payload"]
    list_select_related = ["seller"]
    date_hierarchy = "created_at"
    ordering = ["-created_at"]

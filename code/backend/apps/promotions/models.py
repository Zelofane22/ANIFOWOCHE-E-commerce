from django.db import models
from django.utils import timezone

from apps.products.models import Category, Product


class Promotion(models.Model):
    """Réduction ciblée sur les produits/catégories d'une boutique et limitée dans le temps."""

    name = models.CharField(max_length=150)
    seller = models.ForeignKey(
        "sellers.SellerProfile",
        on_delete=models.CASCADE,
        related_name="promotions",
        null=True,
        blank=True,
    )
    discount_percent = models.PositiveIntegerField(help_text="Réduction en % (0-100)")
    products = models.ManyToManyField(Product, blank=True, related_name="promotions")
    categories = models.ManyToManyField(Category, blank=True, related_name="promotions")
    starts_at = models.DateTimeField()
    ends_at = models.DateTimeField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-starts_at"]

    def __str__(self):
        # Représentation lisible : nom de la promotion + taux de réduction.
        return f"{self.name} (-{self.discount_percent}%)"


class Coupon(models.Model):
    """Code promo global historique ou code Business limité à la boutique propriétaire."""

    code = models.CharField(max_length=30, unique=True)
    seller = models.ForeignKey(
        "sellers.SellerProfile",
        on_delete=models.CASCADE,
        related_name="coupons",
        null=True,
        blank=True,
    )
    discount_percent = models.PositiveIntegerField(help_text="Réduction en % (0-100)")
    max_uses = models.PositiveIntegerField(default=1)
    used_count = models.PositiveIntegerField(default=0)
    expires_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.code

    def is_valid(self):
        # Vérifie successivement : actif, non expiré, et quota d'utilisations restant.
        if not self.is_active:
            return False
        if self.expires_at and self.expires_at < timezone.now():
            return False
        if self.used_count >= self.max_uses:
            return False
        return True

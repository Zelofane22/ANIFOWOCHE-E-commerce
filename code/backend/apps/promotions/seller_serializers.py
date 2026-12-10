from rest_framework import serializers

from apps.products.models import Category, Product

from .models import Coupon, Promotion


class SellerPromotionSerializer(serializers.ModelSerializer):
    products = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Product.objects.all(), required=False
    )
    categories = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Category.objects.all(), required=False
    )
    discount_percent = serializers.IntegerField(min_value=1, max_value=100)

    class Meta:
        model = Promotion
        fields = [
            "id",
            "name",
            "discount_percent",
            "products",
            "categories",
            "starts_at",
            "ends_at",
            "is_active",
        ]

    def validate_products(self, products):
        seller = self.context["seller"]
        if any(product.seller_id != seller.id for product in products):
            raise serializers.ValidationError(
                "Une promotion ne peut cibler que vos propres produits."
            )
        return products

    def validate(self, attrs):
        starts_at = attrs.get("starts_at", getattr(self.instance, "starts_at", None))
        ends_at = attrs.get("ends_at", getattr(self.instance, "ends_at", None))
        products = attrs.get(
            "products", self.instance.products.all() if self.instance else []
        )
        categories = attrs.get(
            "categories", self.instance.categories.all() if self.instance else []
        )
        if starts_at and ends_at and starts_at >= ends_at:
            raise serializers.ValidationError(
                {"ends_at": "La date de fin doit être postérieure à la date de début."}
            )
        if not products and not categories:
            raise serializers.ValidationError(
                {"products": "Choisissez au moins un produit ou une catégorie."}
            )
        return attrs


class SellerCouponSerializer(serializers.ModelSerializer):
    discount_percent = serializers.IntegerField(min_value=1, max_value=100)
    max_uses = serializers.IntegerField(min_value=1)
    used_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Coupon
        fields = [
            "id",
            "code",
            "discount_percent",
            "max_uses",
            "used_count",
            "expires_at",
            "is_active",
        ]

    def validate_code(self, value):
        code = value.strip().upper()
        existing = Coupon.objects.filter(code__iexact=code)
        if self.instance:
            existing = existing.exclude(pk=self.instance.pk)
        if existing.exists():
            raise serializers.ValidationError(
                "Un coupon avec ce code existe déjà."
            )
        return code

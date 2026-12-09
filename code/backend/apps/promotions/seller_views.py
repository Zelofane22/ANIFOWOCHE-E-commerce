from rest_framework import permissions, viewsets
from rest_framework.exceptions import NotFound

from apps.sellers.limits import require_feature
from apps.sellers.models import SellerProfile

from .models import Coupon, Promotion
from .seller_serializers import SellerCouponSerializer, SellerPromotionSerializer


class SellerPromotionViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SellerPromotionSerializer

    def get_seller(self):
        try:
            seller = self.request.user.seller_profile
        except SellerProfile.DoesNotExist as exc:
            raise NotFound("Aucun profil vendeur n'est associé à ce compte.") from exc
        require_feature(seller, "promotions")
        return seller

    def get_queryset(self):
        return Promotion.objects.filter(seller=self.get_seller()).prefetch_related(
            "products", "categories"
        )

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context["seller"] = self.get_seller()
        return context

    def perform_create(self, serializer):
        serializer.save(seller=self.get_seller())


class SellerCouponViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SellerCouponSerializer

    def get_seller(self):
        try:
            seller = self.request.user.seller_profile
        except SellerProfile.DoesNotExist as exc:
            raise NotFound("Aucun profil vendeur n'est associé à ce compte.") from exc
        require_feature(seller, "promotions")
        return seller

    def get_queryset(self):
        return Coupon.objects.filter(seller=self.get_seller())

    def perform_create(self, serializer):
        serializer.save(seller=self.get_seller())

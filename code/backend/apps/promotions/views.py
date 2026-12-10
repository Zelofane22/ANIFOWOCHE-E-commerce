from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.products.models import Product
from apps.sellers.limits import has_feature

from .models import Coupon
from .serializers import ValidateCouponSerializer


class ValidateCouponView(APIView):
    """Vérifie qu'un code coupon est utilisable (actif, non expiré, non épuisé)
    sans le consommer — la consommation (used_count) se fait à la création
    de la commande, voir apps.orders.serializers.OrderSerializer."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        # Validation de l'entrée (le champ code est obligatoire).
        serializer = ValidateCouponSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        code = serializer.validated_data["code"].strip()

        # Recherche du coupon (insensible à la casse) puis vérification de son état.
        coupon = Coupon.objects.filter(code__iexact=code).first() if code else None
        if not coupon or not coupon.is_valid():
            return Response({"detail": "Code coupon invalide ou expiré."}, status=status.HTTP_400_BAD_REQUEST)

        if coupon.seller_id:
            # ``has_feature`` inclut l'exemption des boutiques officielles
            # (plan BUSINESS forcé, aucune facturation).
            if not has_feature(coupon.seller, "promotions"):
                return Response(
                    {"detail": "Ce code coupon n'est plus actif pour cette boutique."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            product_ids = serializer.validated_data.get("product_ids", [])
            if not Product.objects.filter(
                id__in=product_ids, seller_id=coupon.seller_id, is_active=True
            ).exists():
                return Response(
                    {"detail": "Ce code ne s'applique à aucun produit de votre panier."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        # Coupon valide : renvoie son code et le taux de réduction applicable.
        return Response(
            {
                "code": coupon.code,
                "discount_percent": coupon.discount_percent,
                "seller_id": coupon.seller_id,
            }
        )

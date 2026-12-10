from rest_framework import serializers


class ValidateCouponSerializer(serializers.Serializer):
    """Validation d'entrée pour la requête de vérification d'un code coupon."""
    code = serializers.CharField()
    product_ids = serializers.ListField(
        child=serializers.IntegerField(min_value=1),
        required=False,
        allow_empty=True,
    )

from django.db.models import IntegerField, OuterRef, Q, Subquery
from django.db.models.functions import Now
from django.utils import timezone

from .models import Promotion


def active_discount_subquery():
    return Subquery(
        Promotion.objects.filter(
            is_active=True,
            starts_at__lte=Now(),
            ends_at__gte=Now(),
        )
        .filter(
            Q(seller__isnull=True)
            | Q(seller_id=OuterRef("seller_id"), seller__plan="BUSINESS")
        )
        .filter(Q(products=OuterRef("pk")) | Q(categories=OuterRef("category_id")))
        .order_by("-discount_percent")
        .values("discount_percent")[:1],
        output_field=IntegerField(),
    )


def active_discount_percent(product, now=None):
    now = now or timezone.now()
    promotions = Promotion.objects.filter(
        is_active=True,
        starts_at__lte=now,
        ends_at__gte=now,
    ).filter(Q(products=product) | Q(categories=product.category))

    if product.seller_id and product.seller.plan == "BUSINESS":
        promotions = promotions.filter(
            Q(seller__isnull=True)
            | Q(seller_id=product.seller_id, seller__plan="BUSINESS")
        )
    else:
        promotions = promotions.filter(seller__isnull=True)

    return promotions.order_by("-discount_percent").values_list(
        "discount_percent", flat=True
    ).first()

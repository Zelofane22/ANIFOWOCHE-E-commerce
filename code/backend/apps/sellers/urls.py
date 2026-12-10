from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.products.views import (OptionGroupViewSet, OptionViewSet,
                                 ProductImageDetailView,
                                 ProductImageListCreateView,
                                 SellerProductViewSet)
from apps.promotions.seller_views import SellerCouponViewSet, SellerPromotionViewSet
from .views import (
    SellerAnalyticsActiveView,
    PublicShopListView,
    PublicShopProductDetailView,
    PublicShopView,
    SellerConfirmPaymentView,
    SellerDashboardView,
    SellerSummaryView,
    SellerPaymentRelaunchView,
    SellerPlansView,
    SellerProfileView,
    SellerRegisterView,
    SellerReportExportView,
    SellerOrderViewSet,
    SellerShopAvatarView,
    SellerSubscriptionCancelView,
    SellerSubscriptionQuoteView,
    SellerSubscriptionRelaunchView,
    SellerSubscriptionReactivateView,
    SellerSubscriptionView,
    ShopSlugAvailabilityView,
)

router = DefaultRouter()
router.register("seller/products", SellerProductViewSet, basename="seller-product")
router.register("seller/orders", SellerOrderViewSet, basename="seller-order")
router.register("seller/promotions", SellerPromotionViewSet, basename="seller-promotion")
router.register("seller/coupons", SellerCouponViewSet, basename="seller-coupon")

option_group_list = OptionGroupViewSet.as_view({"get": "list", "post": "create"})
option_group_detail = OptionGroupViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})
option_list = OptionViewSet.as_view({"get": "list", "post": "create"})
option_detail = OptionViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})

urlpatterns = [
    path("", include(router.urls)),
    path("seller/products/<slug:slug>/images/", ProductImageListCreateView.as_view(), name="seller-product-images"),
    path("seller/products/<slug:slug>/images/<int:image_id>/", ProductImageDetailView.as_view(), name="seller-product-image-detail"),
    path("seller/products/<slug:product_slug>/option-groups/", option_group_list, name="seller-option-group-list"),
    path("seller/products/<slug:product_slug>/option-groups/<int:pk>/", option_group_detail, name="seller-option-group-detail"),
    path("seller/products/<slug:product_slug>/option-groups/<int:group_pk>/options/", option_list, name="seller-option-list"),
    path("seller/products/<slug:product_slug>/option-groups/<int:group_pk>/options/<int:pk>/", option_detail, name="seller-option-detail"),
    path("seller/register/", SellerRegisterView.as_view(), name="seller-register"),
    path("seller/profile/", SellerProfileView.as_view(), name="seller-profile"),
    path("sellers/analytics/active/", SellerAnalyticsActiveView.as_view(), name="sellers-analytics-active"),
    path("seller/shop/slug-availability/", ShopSlugAvailabilityView.as_view(), name="seller-shop-slug-availability"),
    path("seller/shop/avatar/", SellerShopAvatarView.as_view(), name="seller-shop-avatar"),
    path("seller/dashboard/", SellerDashboardView.as_view(), name="seller-dashboard"),
    path("seller/summary/", SellerSummaryView.as_view(), name="seller-summary"),
    path("seller/subscription/quote/", SellerSubscriptionQuoteView.as_view(), name="seller-subscription-quote"),
    path("seller/reports/export/", SellerReportExportView.as_view(), name="seller-report-export"),
    path("seller/subscription/", SellerSubscriptionView.as_view(), name="seller-subscription"),
    path("seller/subscription/relance-paiement/", SellerSubscriptionRelaunchView.as_view(), name="seller-subscription-relaunch"),
    path("seller/subscription/cancel/", SellerSubscriptionCancelView.as_view(), name="seller-subscription-cancel"),
    path("seller/subscription/reactivate/", SellerSubscriptionReactivateView.as_view(), name="seller-subscription-reactivate"),
    path("public/plans/", SellerPlansView.as_view(), name="public-plans"),
    path("seller/orders/<int:order_id>/relance-paiement/", SellerPaymentRelaunchView.as_view(), name="seller-payment-relaunch"),
    path("seller/orders/<int:order_id>/confirmer-paiement/", SellerConfirmPaymentView.as_view(), name="seller-confirm-payment"),
    path("public/shops/", PublicShopListView.as_view(), name="public-shop-list"),
    path("public/shops/<slug:slug>/", PublicShopView.as_view(), name="public-shop-detail"),
    path("public/shops/<slug:shop_slug>/products/<slug:slug>/",
         PublicShopProductDetailView.as_view(), name="public-shop-product-detail"),
]

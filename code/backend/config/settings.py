from datetime import timedelta
import os
from pathlib import Path
from urllib.parse import urlsplit

import dj_database_url
from decouple import Csv, config
from django.core.exceptions import DisallowedHost, ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent
# Hébergement : la production tourne sur le VPS Hostinger (Dokploy, PRODUCTION=true),
# l'environnement de développement déployé tourne sur Render (variable RENDER).
ON_RENDER = bool(os.environ.get("RENDER"))
IS_PRODUCTION = os.environ.get("PRODUCTION", "").lower() in ("1", "true", "yes")
# Instance déployée (prod Hostinger ou dev Render) : jamais DEBUG par défaut.
IS_DEPLOYED = IS_PRODUCTION or ON_RENDER


def _normalize_origins(origins):
    normalized = []
    for origin in origins:
        origin = origin.strip()
        if not origin:
            continue

        parsed = urlsplit(origin)
        if parsed.scheme and parsed.netloc:
            origin = f"{parsed.scheme}://{parsed.netloc}"
        else:
            origin = origin.rstrip("/")

        if origin not in normalized:
            normalized.append(origin)
    return normalized


def _append_origins(origins, additional_origins):
    for origin in _normalize_origins(additional_origins):
        if origin not in origins:
            origins.append(origin)
    return origins


def _expand_with_www_variants(origins):
    """Ajoute les variantes www/non-www pour anifowoche.com pour éviter
    les erreurs CORS quand l'utilisateur accède via www.anifowoche.com
    alors que l'origin autorisée est anifowoche.com (ou inversement).
    Utile car Vercel sert les deux domaines vers le même déploiement."""
    expanded = list(origins)
    for origin in list(origins):
        parsed = urlsplit(origin)
        if not parsed.scheme or not parsed.netloc:
            continue
        host = parsed.netloc.lower()
        # Ne traiter que les domaines anifowoche.com (apex et sous-domaines)
        if not host.endswith("anifowoche.com"):
            continue
        if host == "anifowoche.com":
            variant = f"{parsed.scheme}://www.{host}"
        elif host == "www.anifowoche.com":
            variant = f"{parsed.scheme}://anifowoche.com"
        elif host == "seller.anifowoche.com":
            # seller n'a pas de variante www, on ignore
            continue
        else:
            continue
        if variant not in expanded:
            expanded.append(variant)
    return expanded

SECRET_KEY = config("SECRET_KEY", default="dev-secret-key-change-me")
DEBUG = config("DEBUG", default=not IS_DEPLOYED, cast=bool)
ALLOWED_HOSTS = list(config("ALLOWED_HOSTS", default="localhost,127.0.0.1", cast=Csv()))

# Hors DEBUG (déploiement réel), refuser de démarrer avec une clé de secours ou trop
# courte pour signature JWT/session — évite de lancer en prod avec la valeur de
# .env.example jamais remplacée (voir docs/security-review.md, US-38).
if not DEBUG and (SECRET_KEY in {"dev-secret-key-change-me", "change-me"} or len(SECRET_KEY) < 32):
    raise ImproperlyConfigured(
        "SECRET_KEY doit être une valeur aléatoire d'au moins 32 caractères en production "
        "(DEBUG=False) — voir backend/.env.example pour la commande de génération."
    )

RENDER_EXTERNAL_HOSTNAME = os.environ.get("RENDER_EXTERNAL_HOSTNAME")
if RENDER_EXTERNAL_HOSTNAME and RENDER_EXTERNAL_HOSTNAME not in ALLOWED_HOSTS:
    ALLOWED_HOSTS.append(RENDER_EXTERNAL_HOSTNAME)

# Identifiants du superadmin créé automatiquement au déploiement (voir entrypoint.sh).
# Changement de mot de passe forcé tant que ce mot de passe par défaut est actif
# (voir apps.core.middleware.ForceDefaultPasswordChangeMiddleware).
DEFAULT_SUPERUSER_USERNAME = config("DEFAULT_SUPERUSER_USERNAME", default="anifowoche")
DEFAULT_SUPERUSER_PASSWORD = config("DEFAULT_SUPERUSER_PASSWORD", default="Anifowoche123!")

# La boutique principale est identifiée par le flag is_official sur le modèle Shop.

INSTALLED_APPS = [
    "unfold",
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "cloudinary_storage",
    "cloudinary",
    "django.contrib.humanize",
    "django.contrib.postgres",
    "rest_framework",
    "rest_framework_simplejwt",
    "corsheaders",
    "django_filters",
    "apps.core",
    "apps.products",
    "apps.orders",
    "apps.payments",
    "apps.users",
    "apps.delivery",
    "apps.notifications",
    "apps.analytics",
    "apps.promotions",
    "apps.content",
    "apps.returns",
    "apps.reviews",
    "apps.wishlist",
    "apps.appearance",
    "apps.sellers",
]

MIDDLEWARE = [
    # GZip en tête : compresse les réponses API (JSON) ; les statiques sont
    # déjà pré-compressés par WhiteNoise et ne sont pas re-compressés.
    "django.middleware.gzip.GZipMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "apps.core.middleware.CurrentUserMiddleware",
    "apps.core.middleware.ForceDefaultPasswordChangeMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
                "apps.notifications.context_processors.backoffice_notifications",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = config("SECURE_SSL_REDIRECT", default=IS_DEPLOYED, cast=bool)
SECURE_HSTS_SECONDS = config("SECURE_HSTS_SECONDS", default=31536000 if IS_PRODUCTION else 0, cast=int)
SECURE_HSTS_INCLUDE_SUBDOMAINS = IS_PRODUCTION
SECURE_HSTS_PRELOAD = IS_PRODUCTION
CSRF_TRUSTED_ORIGINS = _normalize_origins(config("CSRF_TRUSTED_ORIGINS", default="", cast=Csv()))
if RENDER_EXTERNAL_HOSTNAME:
    CSRF_TRUSTED_ORIGINS.append(f"https://{RENDER_EXTERNAL_HOSTNAME}")
SESSION_COOKIE_SECURE = not DEBUG
CSRF_COOKIE_SECURE = not DEBUG
# Durcissement des en-têtes de réponse : refuse le sniffing MIME
# (X-Content-Type-Options: nosniff) et borne les infos envoyées au
# navigateur via le Referer (Referrer-Policy: strict-origin-when-cross-origin).
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "strict-origin-when-cross-origin"
X_FRAME_OPTIONS = "DENY"

# Render injecte DATABASE_URL (PostgreSQL) : on l'utilise si présente,
# sinon on retombe sur les variables DB_* discrètes (docker compose local).
_local_db_url = "postgresql://{user}:{password}@{host}:{port}/{name}".format(
    user=config("DB_USER", default="anifowoche"),
    password=config("DB_PASSWORD", default=""),
    host=config("DB_HOST", default="localhost"),
    port=config("DB_PORT", default="5432"),
    name=config("DB_NAME", default="anifowoche"),
)
DATABASES = {
    "default": dj_database_url.config(default=_local_db_url, conn_max_age=600)
}

AUTHENTICATION_BACKENDS = [
    "apps.users.backends.EmailOrPhoneModelBackend",
    "django.contrib.auth.backends.ModelBackend",
]

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "fr-fr"
TIME_ZONE = "Africa/Porto-Novo"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STATICFILES_STORAGE = "django.contrib.staticfiles.storage.StaticFilesStorage"
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
}
MEDIA_URL = "media/"
MEDIA_ROOT = BASE_DIR / "media"

# Cloudinary (stockage des images produits/bannières). Laisser les variables
# vides en local pour garder le stockage disque (FileSystemStorage) ; les
# renseigner sur les instances déployées (prod Hostinger, dev Render) pour
# bénéficier du CDN et de la persistance entre déploiements.
#
# CLOUDINARY_FOLDER isole les médias par environnement : « Prod-anifowoche »
# sur la prod (Hostinger), « dev-anifowoche » partout ailleurs (défaut, pour
# qu'un oubli de configuration n'écrive jamais dans le dossier de prod).
# Les médias historiques stockés sous « media/ » restent servis tels quels.
CLOUDINARY_CLOUD_NAME = config("CLOUDINARY_CLOUD_NAME", default="")
CLOUDINARY_API_KEY = config("CLOUDINARY_API_KEY", default="")
CLOUDINARY_API_SECRET = config("CLOUDINARY_API_SECRET", default="")
CLOUDINARY_FOLDER = config("CLOUDINARY_FOLDER", default="dev-anifowoche").strip("/")

if CLOUDINARY_CLOUD_NAME and CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET:
    CLOUDINARY_STORAGE = {
        "CLOUD_NAME": CLOUDINARY_CLOUD_NAME,
        "API_KEY": CLOUDINARY_API_KEY,
        "API_SECRET": CLOUDINARY_API_SECRET,
        "PREFIX": f"{CLOUDINARY_FOLDER}/{MEDIA_URL}",
    }
    if DEBUG:
        STORAGES["default"] = {
            "BACKEND": "apps.core.storage.ReadOnlyCloudinaryStorage",
        }
    else:
        STORAGES["default"] = {
            "BACKEND": "apps.core.storage.FolderedCloudinaryStorage",
        }

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ),
    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.AllowAny",
    ),
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
    "DEFAULT_THROTTLE_CLASSES": (
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
    ),
    "DEFAULT_THROTTLE_RATES": {
        "anon": "60/minute",
        "user": "300/minute",
        "auth": "10/minute",
        "payments": "20/minute",
    },
}

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(hours=1),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
}

# Intégration FedaPay (sandbox). Valeurs placeholder tant que les vraies clés
# ne sont pas fournies via les variables d'environnement — voir docs/stack-technique.md.
FEDAPAY_BASE_URL = config("FEDAPAY_BASE_URL", default="https://sandbox-api.fedapay.com")
FEDAPAY_SECRET_KEY = config("FEDAPAY_SECRET_KEY", default="sk_sandbox_placeholder")
FEDAPAY_WEBHOOK_SECRET = config("FEDAPAY_WEBHOOK_SECRET", default="whsec_placeholder")
# Tolerance (secondes) sur l'horodatage des webhooks FedaPay : au-dela,
# l'evenement est rejete (protection contre le rejeu d'evenements interceptes).
FEDAPAY_WEBHOOK_TOLERANCE_SECONDS = config("FEDAPAY_WEBHOOK_TOLERANCE_SECONDS", default=300, cast=int)
FRONTEND_BASE_URL = config("FRONTEND_BASE_URL", default="http://localhost:5173")
SELLER_FRONTEND_BASE_URL = config("SELLER_FRONTEND_BASE_URL", default=FRONTEND_BASE_URL)

CORS_ALLOWED_ORIGINS = _expand_with_www_variants(
    _append_origins(
        _normalize_origins(config("CORS_ALLOWED_ORIGINS", default="http://localhost:5173", cast=Csv())),
        [FRONTEND_BASE_URL, SELLER_FRONTEND_BASE_URL],
    )
)
CSRF_TRUSTED_ORIGINS = _expand_with_www_variants(
    _append_origins(CSRF_TRUSTED_ORIGINS, [FRONTEND_BASE_URL, SELLER_FRONTEND_BASE_URL])
)

# Notifications WhatsApp Business Cloud API (Meta). Valeurs placeholder tant
# que le vrai token et le phone_number_id ne sont pas fournis — voir
# docs/stack-technique.md (WhatsApp Business).
WHATSAPP_API_BASE_URL = config("WHATSAPP_API_BASE_URL", default="https://graph.facebook.com/v20.0")
WHATSAPP_PHONE_NUMBER_ID = config("WHATSAPP_PHONE_NUMBER_ID", default="000000000000000")
WHATSAPP_ACCESS_TOKEN = config("WHATSAPP_ACCESS_TOKEN", default="whatsapp_token_placeholder")

# Notifications par email via Resend. Valeurs placeholder (adresse de test
# resend.dev, clé factice) tant qu'un domaine vérifié et une vraie clé API
# ne sont pas fournis via les variables d'environnement — voir
# https://resend.com/docs/api-reference/emails/send-email.
RESEND_API_BASE_URL = config("RESEND_API_BASE_URL", default="https://api.resend.com")
RESEND_API_KEY = config("RESEND_API_KEY", default="re_placeholder")
RESEND_FROM_EMAIL = config("RESEND_FROM_EMAIL", default="ANIFOWOCHE <onboarding@resend.dev>")

# Relance des paniers abandonnés : délai (en heures) après la dernière activité
# du panier avant qu'il soit considéré comme abandonné et relancé par email
# (voir apps.orders.services.send_abandoned_cart_reminders).
ABANDONED_CART_DELAY_HOURS = config("ABANDONED_CART_DELAY_HOURS", default=2, cast=int)

# Protection des données (Code du numérique, Livre V) : version des CGU /
# politique de confidentialité acceptée à l'inscription (doit suivre
# LEGAL_UPDATED_AT_ISO côté frontend) et durées de conservation appliquées par
# la commande ``purge_personal_data``.
LEGAL_TERMS_VERSION = "2026-12-08"
RETENTION_INACTIVE_ACCOUNT_DAYS = config("RETENTION_INACTIVE_ACCOUNT_DAYS", default=3 * 365, cast=int)
RETENTION_ABANDONED_CART_DAYS = config("RETENTION_ABANDONED_CART_DAYS", default=90, cast=int)
RETENTION_PAGEVIEW_DAYS = config("RETENTION_PAGEVIEW_DAYS", default=365, cast=int)

# Tunnel ngrok (dev uniquement) pour tester en local les webhooks externes
# (FedaPay...) qui ne peuvent pas atteindre localhost. Vide par défaut : la
# commande `manage.py start_ngrok` refuse de démarrer sans token — voir
# https://dashboard.ngrok.com/get-started/your-authtoken.
NGROK_AUTHTOKEN = config("NGROK_AUTHTOKEN", default="")

# Thème de l'admin Django (django-unfold) — couleurs alignées sur la charte
# frontend (voir code/frontend/src/index.css : --color-brand et dérivés).
from django.templatetags.static import static  # noqa: E402
from django.urls import reverse_lazy  # noqa: E402


def _pending_orders_badge(request):
    from apps.orders.models import Order

    count = Order.objects.filter(status=Order.Status.RECEIVED).count()
    return count or None


def _pending_setting_requests_badge(request):
    from apps.core.models import SettingChangeRequest

    count = SettingChangeRequest.objects.filter(status=SettingChangeRequest.Status.PENDING).count()
    return count or None


def _pending_payments_badge(request):
    from apps.payments.models import Payment

    count = Payment.objects.filter(status=Payment.Status.PENDING).count()
    return count or None


UNFOLD = {
    "SITE_TITLE": "ANIFOWOCHE Admin",
    "SITE_HEADER": "ANIFOWOCHE",
    "SITE_SUBHEADER": "Administration",
    "SITE_SYMBOL": "storefront",
    "SHOW_HISTORY": True,
    "STYLES": [
        lambda request: static("admin/css/custom.css"),
    ],
    "COLORS": {
        "primary": {
            "50": "253 251 232",
            "100": "250 246 201",
            "200": "245 238 150",
            "300": "240 230 100",
            "400": "235 220 60",
            "500": "230 211 21",
            "600": "#a98111",
            "700": "184 166 15",
            "800": "140 126 12",
            "900": "100 90 9",
            "950": "70 63 6",
        },
    },
    "DASHBOARD_CALLBACK": "apps.core.dashboard.dashboard_callback",
    "SIDEBAR": {
        "show_search": True,
        "navigation": [
            {
                "title": "Pilotage",
                "separator": True,
                "items": [
                    {
                        "title": "Tableau de bord",
                        "icon": "dashboard",
                        "link": reverse_lazy("admin:index"),
                    },
                    {
                        "title": "Rapports",
                        "icon": "bar_chart",
                        "link": "/admin/rapports/",
                    },
                ],
            },
            {
                "title": "Ventes",
                "separator": True,
                "items": [
                    {
                        "title": "Commandes",
                        "icon": "shopping_bag",
                        "link": reverse_lazy("admin:orders_order_changelist"),
                        "badge": _pending_orders_badge,
                    },
                    {
                        "title": "Paiements",
                        "icon": "payments",
                        "link": reverse_lazy("admin:payments_payment_changelist"),
                        "badge": _pending_payments_badge,
                    },
                    {
                        "title": "Livraisons",
                        "icon": "local_shipping",
                        "link": reverse_lazy("admin:delivery_delivery_changelist"),
                    },
                    {
                        "title": "Retours & Remboursements",
                        "icon": "assignment_return",
                        "link": reverse_lazy("admin:returns_returnrequest_changelist"),
                    },
                ],
            },
            {
                "title": "Inventaire",
                "separator": True,
                "items": [
                    {
                        "title": "Produits",
                        "icon": "inventory_2",
                        "link": reverse_lazy("admin:products_product_changelist"),
                    },
                    {
                        "title": "Catégories",
                        "icon": "category",
                        "link": reverse_lazy("admin:products_category_changelist"),
                    },
                    {
                        "title": "Stock produits",
                        "icon": "warehouse",
                        "link": "/admin/products/product/?o=6",
                    },
                ],
            },
            {
                "title": "Clients",
                "separator": True,
                "items": [
                    {
                        "title": "Clients",
                        "icon": "group",
                        "link": reverse_lazy("admin:users_client_changelist"),
                    },
                    {
                        "title": "Avis",
                        "icon": "reviews",
                        "link": reverse_lazy("admin:reviews_review_changelist"),
                    },
                    {
                        "title": "Listes d'envies",
                        "icon": "favorite",
                        "link": reverse_lazy("admin:wishlist_wishlistitem_changelist"),
                    },
                ],
            },
            {
                "title": "Vendeurs",
                "separator": True,
                "items": [
                    {
                        "title": "Profils vendeurs",
                        "icon": "badge",
                        "link": reverse_lazy("admin:sellers_sellerprofile_changelist"),
                    },
                    {
                        "title": "Boutiques",
                        "icon": "store",
                        "link": reverse_lazy("admin:sellers_shop_changelist"),
                    },
                ],
            },
            {
                "title": "Communication",
                "separator": True,
                "items": [
                    {
                        "title": "Contenu",
                        "icon": "article",
                        "link": reverse_lazy("admin:content_banner_changelist"),
                    },
                    {
                        "title": "Apparence du site",
                        "icon": "palette",
                        "link": reverse_lazy("admin:appearance_sitetheme_changelist"),
                    },
                    {
                        "title": "Sections d'accueil",
                        "icon": "view_quilt",
                        "link": reverse_lazy("admin:appearance_homesection_changelist"),
                    },
                ],
            },
            {
                "title": "Réglages boutique",
                "separator": True,
                "items": [
                    {
                        "title": "Réglages boutique",
                        "icon": "storefront",
                        "link": "/admin/reglages/",
                        "badge": _pending_setting_requests_badge,
                    },
                ],
            },
            {
                "title": "Administration",
                "separator": True,
                "items": [
                    {
                        "title": "Administrateurs",
                        "icon": "manage_accounts",
                        "link": reverse_lazy("admin:users_adminuser_changelist"),
                    },
                    {
                        "title": "Activité système",
                        "icon": "history",
                        "link": reverse_lazy("admin:admin_logentry_changelist"),
                    },
                ],
            },
        ],
    },
}


# ─── Sentry (monitoring d'erreurs et de performance) ─────────────────────────
# Peut être surchargé via SENTRY_DSN si le projet Sentry change.
SENTRY_DSN = os.environ.get("SENTRY_DSN", "")
# Actif sur toute instance déployée ; l'environnement Sentry distingue la prod
# (Hostinger) du dev (Render).
if IS_DEPLOYED and SENTRY_DSN:
    import sentry_sdk

    sentry_sdk.init(
        dsn=SENTRY_DSN,
        environment=os.environ.get(
            "SENTRY_ENVIRONMENT", "production" if IS_PRODUCTION else "development"
        ),
        release=os.environ.get("RENDER_GIT_COMMIT", "") or os.environ.get("GIT_COMMIT", "") or None,
        # 10 % des requêtes tracées pour le monitoring de performance.
        traces_sample_rate=float(os.environ.get("SENTRY_TRACES_SAMPLE_RATE", "0.1")),
        ignore_errors=[DisallowedHost],
        # Ne jamais envoyer les données personnelles (noms, téléphones,
        # adresses des clients) dans les événements. En Sentry 3, cette
        # configuration remplace send_default_pii=False.
        data_collection={
            "user_info": False,
            "http_bodies": [],
            "graphql": {"document": False, "variables": False},
            "gen_ai": {"inputs": False, "outputs": False},
            "mcp": {"inputs": False, "outputs": False},
            "database_query_data": False,
            "queues": False,
            "stack_frame_variables": {"mode": "denylist"},
            "http_headers": {
                "request": {
                    "mode": "denylist",
                    "terms": ["forwarded", "-ip", "remote-", "via", "-user"],
                },
            },
            "cookies": {
                "mode": "denylist",
                "terms": ["forwarded", "-ip", "remote-", "via", "-user"],
            },
            "url_query_params": {
                "mode": "denylist",
                "terms": ["forwarded", "-ip", "remote-", "via", "-user"],
            },
        },
    )

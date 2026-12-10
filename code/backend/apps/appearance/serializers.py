from django.conf import settings
from rest_framework import serializers

from .models import AppearanceVersion, FooterBlock, HomeSection, MenuItem, SiteTheme



class SiteThemeSerializer(serializers.ModelSerializer):
    """Sérialise le thème du site : logo en URL absolue."""
    logo = serializers.SerializerMethodField()

    class Meta:
        model = SiteTheme
        fields = [
            "site_name",
            "logo",
            "trust_arguments",
        ]

    def get_logo(self, theme):
        # Renvoie l'URL absolue du logo (None si non défini).
        if not theme.logo:
            return None
        request = self.context.get("request")
        if request is not None:
            return request.build_absolute_uri(theme.logo.url)
        return theme.logo.url


class HomeSectionSerializer(serializers.ModelSerializer):
    """Sérialise une section d'accueil avec les noms exposés côté frontend."""
    type = serializers.CharField(source="section_type")
    enabled = serializers.BooleanField(source="is_enabled")

    class Meta:
        model = HomeSection
        fields = ["type", "enabled", "order"]


class MenuItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuItem
        fields = ["label", "url", "order"]


class FooterBlockSerializer(serializers.ModelSerializer):
    class Meta:
        model = FooterBlock
        fields = ["title", "items", "order"]


def render_theme_snapshot(snapshot, request=None):
    """Transforme un snapshot de thème en payload public (logo en URL absolue).

    Le snapshot stocke le logo sous forme de nom de fichier relatif ; le
    frontend public attend une URL absolue comme celle produite par
    SiteThemeSerializer."""
    data = dict(snapshot or {})
    data.pop("colors", None)  # palette éditable retirée : clé obsolète ignorée
    logo = data.get("logo")
    if logo and request is not None:
        data["logo"] = request.build_absolute_uri(settings.MEDIA_URL + str(logo).lstrip("/"))
    elif not logo:
        data["logo"] = None
    return data


class AppearanceVersionSerializer(serializers.ModelSerializer):
    """Sérialise une version d'apparence (thème + sections + métadonnées)."""

    class Meta:
        model = AppearanceVersion
        fields = [
            "id",
            "status",
            "theme",
            "sections",
            "published_at",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "status", "published_at", "created_at", "updated_at"]

    def to_representation(self, instance):
        # Les versions antérieures à l'ajout d'un type de section sont
        # complétées pour que l'admin puisse régler toutes les sections.
        data = super().to_representation(instance)
        data["sections"] = HomeSection.complete_snapshot(data.get("sections"))
        data["theme"] = {k: v for k, v in (data.get("theme") or {}).items() if k != "colors"}
        return data

    def validate_theme(self, value):
        # Le thème doit être un objet ; la clé obsolète "colors" est ignorée.
        if not isinstance(value, dict):
            raise serializers.ValidationError("Le thème doit être un objet.")
        value.pop("colors", None)
        return value

    def validate_sections(self, value):
        # Les sections doivent être une liste d'objets {type, enabled, order}.
        if not isinstance(value, list):
            raise serializers.ValidationError("Les sections doivent être une liste.")
        for section in value:
            if not isinstance(section, dict) or "type" not in section:
                raise serializers.ValidationError(
                    "Chaque section doit être un objet contenant au moins 'type'."
                )
        return value

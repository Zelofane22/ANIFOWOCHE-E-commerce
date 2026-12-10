from django.conf import settings
from django.db import models
from django.utils import timezone


class SiteTheme(models.Model):
    """Réglages d'apparence du site (CMS d'apparence, US-50/US-51) — singleton
    (une seule ligne, toujours pk=1).

    Regroupe l'identité de la boutique (nom, logo) et les arguments de
    confiance. Le frontend récupère ces valeurs via /api/site-config/ sans
    redéploiement. La palette de couleurs n'est volontairement PAS éditable
    ici : elle vit dans le design system du frontend (index.css, @theme), afin
    de garantir contraste et cohérence visuelle."""

    site_name = models.CharField(max_length=100, default="ANIFOWOCHE")
    logo = models.ImageField(upload_to="appearance/", blank=True, null=True)

    trust_arguments = models.JSONField(
        default=list,
        blank=True,
        help_text=(
            "Liste de textes courts (arguments de confiance), "
            "ex. ['Livraison sous 48h', 'Paiement MTN, Moov, Visa']."
        ),
    )

    class Meta:
        verbose_name = "Apparence du site"
        verbose_name_plural = "Apparence du site"

    def __str__(self):
        # Représentation lisible : libellé du modèle de réglages.
        return "Apparence du site"

    def save(self, *args, **kwargs):
        # Force la clé primaire à 1 pour garantir le comportement singleton.
        self.pk = 1
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        # Empêche la suppression du singleton par l'admin.
        pass

    @classmethod
    def get_solo(cls):
        """Récupère (ou crée) la ligne unique de réglages d'apparence."""
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class HomeSection(models.Model):
    """Section prédéfinie et pilotable de la page d'accueil (US-53).

    L'admin ne crée ni ne supprime de sections : il active/désactive et
    ordonne les sections prédéfinies. ensure_defaults() garantit leur
    présence."""

    class SectionType(models.TextChoices):
        DEALS = "deals", "Bonnes affaires"
        TRUST = "trust", "Arguments de confiance"
        CATEGORIES = "categories", "Catégories"
        FEATURED = "featured", "Produits mis en avant"
        NEW_ARRIVALS = "new_arrivals", "Nouveautés"

    # Ordre par défaut d'une installation neuve.
    DEFAULT_ORDER = [
        SectionType.DEALS,
        SectionType.TRUST,
        SectionType.CATEGORIES,
        SectionType.FEATURED,
        SectionType.NEW_ARRIVALS,
    ]

    section_type = models.CharField(max_length=20, choices=SectionType.choices, unique=True)
    is_enabled = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "Section d'accueil"
        verbose_name_plural = "Sections d'accueil"

    def __str__(self):
        # Représentation lisible : libellé du type de section.
        return self.get_section_type_display()

    @classmethod
    def ensure_defaults(cls):
        """Crée les sections prédéfinies absentes. Une section manquante est
        ajoutée à la fin (après la plus grande position existante), pour ne
        pas bousculer l'ordre déjà choisi par l'admin."""
        existing = dict(cls.objects.values_list("section_type", "order"))
        next_order = max(existing.values(), default=-1) + 1
        for index, section_type in enumerate(cls.DEFAULT_ORDER):
            if section_type in existing:
                continue
            cls.objects.create(
                section_type=section_type,
                order=index if not existing else next_order,
                is_enabled=True,
            )
            next_order += 1

    @classmethod
    def complete_snapshot(cls, sections):
        """Complète un snapshot [{type, enabled, order}] avec les sections
        prédéfinies qu'il ne contient pas (versions créées avant l'ajout d'un
        nouveau type), placées à la fin et activées."""
        sections = [dict(s) for s in (sections or []) if isinstance(s, dict)]
        known = {s.get("type") for s in sections}
        next_order = max((s.get("order", 0) for s in sections), default=-1) + 1
        for section_type in cls.DEFAULT_ORDER:
            if section_type.value not in known:
                sections.append({"type": section_type.value, "enabled": True, "order": next_order})
                next_order += 1
        return sections


class MenuItem(models.Model):
    """Élément de menu de navigation éditable depuis l'admin (US-E14)."""

    label = models.CharField(max_length=100)
    url = models.CharField(max_length=200)
    order = models.PositiveIntegerField(default=0)
    is_visible = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "Élément de menu"
        verbose_name_plural = "Éléments de menu"

    def __str__(self):
        return self.label


class FooterBlock(models.Model):
    """Bloc de colonne dans le footer, éditable depuis l'admin (US-E14)."""

    title = models.CharField(max_length=100)
    items = models.JSONField(
        default=list,
        help_text='Liste d\'objets {"label", "url"}',
    )
    order = models.PositiveIntegerField(default=0)
    is_visible = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "Bloc footer"
        verbose_name_plural = "Blocs footer"

    def __str__(self):
        return self.title


class AppearanceVersion(models.Model):
    """Version d'apparence (US-54) : snapshot de la configuration d'apparence
    (thème + sections d'accueil) permettant le workflow
    brouillon → prévisualisation → publication → historique/restauration.

    Tant qu'une version n'est pas publiée, le singleton SiteTheme et les
    HomeSection restent inchangés : la vitrine publique (/api/site-config/)
    ne reflète que la dernière version publiée."""

    class Status(models.TextChoices):
        DRAFT = "draft", "Brouillon"
        PUBLISHED = "published", "Publiée"

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.DRAFT,
    )
    # Snapshot JSON du SiteTheme : {site_name, logo (nom relatif ou null),
    # trust_arguments}. Les anciens snapshots peuvent contenir une clé
    # "colors" (palette éditable, retirée) : elle est ignorée.
    theme = models.JSONField(default=dict)
    # Snapshot JSON des HomeSection : [{"type", "enabled", "order"}, ...].
    sections = models.JSONField(default=list)
    published_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="appearance_versions",
    )

    class Meta:
        ordering = ["-published_at", "-id"]
        verbose_name = "Version d'apparence"
        verbose_name_plural = "Versions d'apparence"

    def __str__(self):
        return f"Apparence #{self.pk} ({self.get_status_display()})"

    # --- Snapshot -----------------------------------------------------------

    @staticmethod
    def serialize_theme(theme):
        """Sérialise le singleton SiteTheme en JSON (logo = nom de fichier relatif)."""
        return {
            "site_name": theme.site_name,
            "logo": theme.logo.name if theme.logo else None,
            "trust_arguments": theme.trust_arguments,
        }

    @staticmethod
    def serialize_sections():
        """Sérialise les HomeSection en liste de {type, enabled, order}."""
        return [
            {"type": s.section_type, "enabled": s.is_enabled, "order": s.order}
            for s in HomeSection.objects.all()
        ]

    @classmethod
    def capture_live(cls, **extra):
        """Construit (sans persister) un snapshot de la configuration live."""
        return cls(
            theme=cls.serialize_theme(SiteTheme.get_solo()),
            sections=cls.serialize_sections(),
            **extra,
        )

    def apply(self):
        """Applique ce snapshot aux modèles live (SiteTheme + HomeSection)."""
        theme = SiteTheme.get_solo()
        data = self.theme or {}
        theme.site_name = data.get("site_name", theme.site_name)
        theme.logo = data.get("logo") or None
        theme.trust_arguments = data.get("trust_arguments", theme.trust_arguments)
        theme.save()

        HomeSection.ensure_defaults()
        for section in self.sections or []:
            section_type = section.get("type")
            if not section_type:
                continue
            HomeSection.objects.filter(section_type=section_type).update(
                is_enabled=section.get("enabled", True),
                order=section.get("order", 0),
            )

    @classmethod
    def get_or_create_draft(cls, user=None):
        """Retourne l'unique brouillon (créé depuis la config live si absent)."""
        draft = cls.objects.filter(status=cls.Status.DRAFT).first()
        if draft is None:
            draft = cls.capture_live(status=cls.Status.DRAFT, created_by=user)
            draft.save()
        return draft

    def publish(self, user=None):
        """Applique le snapshot au live puis marque la version comme publiée."""
        self.apply()
        self.status = self.Status.PUBLISHED
        self.published_at = timezone.now()
        if user is not None:
            self.created_by = user
        self.save()
        return self

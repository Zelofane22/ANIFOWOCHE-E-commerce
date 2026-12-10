from django.db import models


class EmailOptOut(models.Model):
    """Adresse email ayant exercé son droit d'opposition aux relances
    commerciales (panier abandonné, offres) — Code du numérique, art. 333
    et 440. Les emails transactionnels (commande, livraison, mot de passe)
    restent envoyés : ils relèvent de l'exécution du contrat."""

    class Source(models.TextChoices):
        REGISTRATION = "registration", "Inscription"
        UNSUBSCRIBE_LINK = "unsubscribe_link", "Lien de désinscription"
        ADMIN = "admin", "Back-office"

    email = models.EmailField(unique=True)
    source = models.CharField(max_length=20, choices=Source.choices, default=Source.UNSUBSCRIBE_LINK)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Opposition aux relances email"
        verbose_name_plural = "Oppositions aux relances email"

    def __str__(self):
        return self.email

    def save(self, *args, **kwargs):
        # Normalise l'email pour une comparaison insensible à la casse.
        self.email = (self.email or "").strip().lower()
        super().save(*args, **kwargs)


class NotificationSettings(models.Model):
    """Réglages globaux des canaux de notification, modifiables par l'admin
    (US Sprint 6) — singleton (une seule ligne, toujours pk=1).

    WhatsApp et SMS restent désactivés par défaut tant qu'aucune vraie clé
    fournisseur n'est configurée (WhatsApp Business API, fournisseur SMS) :
    voir apps.notifications.services._resolve_channel, qui retombe sur
    l'email si le canal préféré du client est désactivé ici."""

    whatsapp_enabled = models.BooleanField(
        default=False,
        help_text="Activer l'envoi réel de notifications WhatsApp (nécessite une vraie clé WhatsApp Business API).",
    )
    sms_enabled = models.BooleanField(
        default=False,
        help_text="Activer l'envoi réel de notifications SMS (nécessite un fournisseur SMS configuré).",
    )

    class Meta:
        verbose_name = "Réglages notifications"
        verbose_name_plural = "Réglages notifications"

    def __str__(self):
        return "Réglages notifications"

    def save(self, *args, **kwargs):
        # Force la clé primaire à 1 pour garantir le comportement singleton.
        self.pk = 1
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        # Empêche la suppression du singleton par l'admin.
        pass

    @classmethod
    def get_solo(cls):
        """Récupère (ou crée) la ligne unique de réglages des notifications."""
        try:
            obj, _ = cls.objects.get_or_create(pk=1)
            return obj
        except cls.MultipleObjectsReturned:
            from django.db import connection
            table = cls._meta.db_table
            with connection.cursor() as cursor:
                cursor.execute(f"SELECT ctid FROM {table} ORDER BY ctid DESC LIMIT 1")
                row = cursor.fetchone()
                if row:
                    keep_ctid = row[0]
                    cursor.execute(f"DELETE FROM {table} WHERE ctid != %s", [keep_ctid])
            obj, _ = cls.objects.get_or_create(pk=1)
            return obj
        except Exception:
            obj = cls.objects.filter(pk=1).first() or cls.objects.first()
            if obj:
                return obj
            return cls.objects.create(pk=1)


class Notification(models.Model):
    class Channel(models.TextChoices):
        WHATSAPP = "whatsapp", "WhatsApp"
        EMAIL = "email", "Email"
        SMS = "sms", "SMS"

    class Event(models.TextChoices):
        ORDER_CONFIRMATION = "order_confirmation", "Confirmation de commande"
        ORDER_CANCELLED = "order_cancelled", "Annulation de commande"
        DELIVERY_IN_TRANSIT = "delivery_in_transit", "Commande en route"
        DELIVERY_CONFIRMED = "delivery_confirmed", "Livraison confirmée"
        INVOICE = "invoice", "Facture"
        ACCOUNT_CREATED = "account_created", "Création de compte"
        SETTING_CHANGE_REQUESTED = "setting_change_requested", "Demande de changement de réglage"
        PAYMENT_RETRY = "payment_retry", "Relance de paiement"
        SUBSCRIPTION_EXPIRING = "subscription_expiring", "Abonnement bientôt expiré"
        SUBSCRIPTION_DOWNGRADED = "subscription_downgraded", "Abonnement expiré (plan FREE)"
        SUBSCRIPTION_CANCELED = "subscription_canceled", "Abonnement résilié"
        SENSITIVE_ACTION = "sensitive_action", "Action sensible"
        ABANDONED_CART = "abandoned_cart", "Panier abandonné"

    class Status(models.TextChoices):
        PENDING = "pending", "En attente"
        SENT = "sent", "Envoyée"
        FAILED = "failed", "Échec"

    channel = models.CharField(max_length=10, choices=Channel.choices, default=Channel.WHATSAPP)
    event = models.CharField(max_length=30, choices=Event.choices)
    recipient_phone = models.CharField(max_length=20, blank=True, default="")
    recipient_email = models.EmailField(blank=True, default="")
    message = models.TextField()
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    provider_message_id = models.CharField(max_length=100, blank=True)
    error_detail = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        # Représentation lisible : événement → destinataire (statut).
        recipient = self.recipient_email or self.recipient_phone
        return f"{self.get_event_display()} → {recipient} ({self.status})"


class BackofficeNotification(models.Model):
    """Alerte éphémère destinée aux administrateurs.

    Contrairement au journal d'envoi client (Notification), ces alertes ne sont
    conservées que tant qu'elles n'ont pas été lues dans le backoffice.
    """

    class Kind(models.TextChoices):
        APPROVAL_REQUIRED = "approval_required", "Validation requise"
        PROVIDER_ERROR = "provider_error", "Erreur fournisseur"
        CONFIGURATION = "configuration", "Problème de configuration"
        SYSTEM_ERROR = "system_error", "Erreur système"
        PAYMENT_FAILED = "payment_failed", "Paiement échoué"
        SENSITIVE_ACTION = "sensitive_action", "Action sensible"

    class Severity(models.TextChoices):
        INFO = "info", "Info"
        WARNING = "warning", "Attention"
        ERROR = "error", "Erreur"

    kind = models.CharField(max_length=30, choices=Kind.choices)
    severity = models.CharField(max_length=10, choices=Severity.choices, default=Severity.WARNING)
    title = models.CharField(max_length=160)
    message = models.TextField()
    action_url = models.CharField(max_length=255, blank=True, default="")
    source = models.CharField(max_length=80, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Alerte backoffice"
        verbose_name_plural = "Alertes backoffice"

    def __str__(self):
        # Représentation lisible : le titre de l'alerte.
        return self.title


class SellerNotification(models.Model):
    """Notification inbox pour un vendeur — messages broadcasts ANIFOWOCHE
    et alertes métier (nouvelle commande, stock bas, etc.)."""

    class Type(models.TextChoices):
        NEW_ORDER = "new_order", "Nouvelle commande"
        ORDER_CANCELLED = "order_cancelled", "Commande annulée"
        LOW_STOCK = "low_stock", "Stock faible"
        PLAN_EXPIRING = "plan_expiring", "Abonnement bientôt expiré"
        BROADCAST = "broadcast", "Message ANIFOWOCHE"
        ACCOUNT = "account", "Compte"
        SYSTEM = "system", "Système"

    seller = models.ForeignKey(
        "sellers.SellerProfile",
        on_delete=models.CASCADE,
        related_name="notifications",
    )
    notification_type = models.CharField(max_length=20, choices=Type.choices, default=Type.BROADCAST)
    title = models.CharField(max_length=200)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(blank=True, null=True)
    action_url = models.CharField(max_length=255, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Notification vendeur"
        verbose_name_plural = "Notifications vendeur"

    def __str__(self):
        return f"{self.title} → {self.seller}"

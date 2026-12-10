# Protection des données personnelles — conformité Bénin

Référence : loi n° 2017-20 portant Code du numérique, Livre V (modifiée par la loi n° 2020-35).
Autorité de contrôle : APDP — https://apdp.bj

## 1. Démarches APDP (hors code, à faire par l'éditeur)

| Action | Article | Statut |
|---|---|---|
| Déclarer les traitements (comptes clients/vendeurs, commandes, paiements, livraison, relances, mesure d'audience), ou désigner un délégué à la protection des données (exemption art. 408) | 405, 408 | À faire |
| Demander l'autorisation de transfert hors du Bénin (Hostinger, Render, Vercel, Cloudinary, Resend, Sentry) | 391, 392, 407-6° | À faire |
| Une fois le récépissé obtenu, renseigner `COMPANY.apdpReference` dans `code/frontend/src/constants/legal.js` (affiché dans les pages légales) | 415 | À faire |
| Tenir le registre des activités de traitement (section 3) | 435 | Modèle ci-dessous |
| Signer ou conserver les contrats de sous-traitance (DPA) de chaque prestataire | 386 | À vérifier |

## 2. Ce que fait l'application

- **Inscription** (client et vendeur) : case obligatoire d'acceptation des CGU et de la politique de confidentialité. La version acceptée est conservée (`users.LegalAcceptance`, visible sur la fiche client dans l'admin). Côté client, une case permet de s'opposer aux relances.
- **Relances panier abandonné** : un lien « Se désinscrire » figure dans chaque e-mail (`/desinscription`). Les oppositions sont listées dans l'admin, rubrique « Oppositions aux relances email » ; on peut aussi y ajouter une adresse à la main. Aucun panier n'est conservé pour une adresse opposée.
- **Demande d'effacement** : dans l'admin, rubrique Clients, sélectionner le compte puis lancer l'action « Anonymiser ». Les commandes restent conservées (obligation comptable). Les comptes vendeurs suivent une procédure manuelle.
- **Durées de conservation** : la commande `purge_personal_data` anonymise les clients inactifs depuis 3 ans et supprime les paniers abandonnés de plus de 90 jours et les vues de page de plus de 12 mois. Les durées sont réglables par variables d'environnement `RETENTION_*`.

**À planifier en production**, chaque jour, comme `send_abandoned_cart_reminders` :

```
python manage.py purge_personal_data            # --dry-run pour compter sans modifier
```

## 3. Modèle de registre des traitements (art. 435)

| Traitement | Finalité | Base | Données | Destinataires | Hors Bénin | Conservation |
|---|---|---|---|---|---|---|
| Comptes clients | Gestion du compte | Contrat | identité, e-mail, téléphone, adresses | équipe, hébergeurs | oui | 3 ans après la dernière connexion |
| Commandes | Vente, livraison, comptabilité | Contrat, obligation légale | commande, adresse, paiement (référence) | vendeur, livreur, FedaPay | oui | 10 ans |
| Relances panier | Rappel commercial | Intérêt légitime + opposition | e-mail, articles | Resend | oui | 90 jours |
| Comptes vendeurs | Gestion boutique, abonnements | Contrat | identité, téléphone, boutique | équipe, FedaPay | oui | 3 ans après la fermeture |
| Mesure d'audience | Statistiques | Intérêt légitime | chemin visité, identifiant de session aléatoire | aucun | oui (hébergement) | 12 mois |
| Erreurs techniques | Sécurité, diagnostic | Intérêt légitime | données techniques, sans nom ni coordonnées | Sentry | oui | 12 mois |

## 4. Procédure en cas de violation de données (art. 427)

1. Contenir l'incident : révoquer les accès et les clés, isoler le service.
2. Notifier **sans délai** l'APDP **et** les personnes concernées, en indiquant :
   - la nature de la violation, les catégories et le nombre approximatif de personnes et d'enregistrements concernés ;
   - un contact (`contact@anifowoche.com`) ;
   - les conséquences probables ;
   - les mesures prises ou envisagées.
3. Consigner l'incident, les décisions et les preuves des notifications.
4. Un prestataire qui constate une violation doit prévenir ANIFOWOCHE sans délai (clause des contrats de sous-traitance).

## 5. Demandes des personnes (art. 437 à 441)

Les demandes arrivent par e-mail à `contact@anifowoche.com`. Répondre sous 30 jours, gratuitement. Demander une pièce d'identité uniquement en cas de doute raisonnable.

- **Accès / portabilité** : exporter le compte, les adresses et les commandes.
- **Rectification** : corriger la fiche client dans l'admin.
- **Effacement** : action « Anonymiser ».
- **Opposition aux relances** : ajouter l'adresse dans « Oppositions aux relances email ».

# Déploiement du backend sur VPS Hostinger avec Dokploy

Migration du backend Django (`code/backend`) et de PostgreSQL depuis Render vers un VPS
Hostinger géré par Dokploy. Le frontend reste sur Vercel, les médias sur Cloudinary,
les fichiers statiques sont servis par WhiteNoise.

Dokploy prend en charge : build du Dockerfile depuis GitHub, HTTPS (Traefik + Let's Encrypt),
variables d'environnement, PostgreSQL, backups S3 et tâches planifiées.

## 1. VPS

1. Créer le VPS avec le template **« Ubuntu 24.04 with Dokploy »**.
2. Ouvrir `http://<IP_VPS>:3000` et créer le compte admin Dokploy.
3. Attribuer un domaine HTTPS au panneau Dokploy (ex. `dokploy.anifowoche.com`,
   enregistrement DNS A vers l'IP du VPS) : *Settings > Web Server > Domain*.
4. Une fois le panneau accessible en HTTPS, fermer le port 3000 :

   ```bash
   ufw default deny incoming
   ufw allow 22/tcp
   ufw allow 80/tcp
   ufw allow 443/tcp
   ufw enable
   ufw status
   ```

   Attention : Docker publie ses ports en contournant ufw. Vérifier depuis l'extérieur
   (`curl http://<IP_VPS>:3000`) que le port 3000 ne répond plus ; sinon, retirer la
   publication du port 3000 dans le service Swarm `dokploy`.

## 2. Base de données

1. Créer le projet **anifowoche**.
2. Ajouter un service *Database* > **PostgreSQL 18**, nommé `anifowoche-db`.
3. Ne **pas** publier de port externe.
4. Copier l'**Internal Connection URL** : elle servira de `DATABASE_URL` au backend.

## 3. Backups

1. *Settings > S3 Destinations* : ajouter une destination S3 externe au VPS
   (Backblaze B2, Cloudflare R2, AWS S3…), puis tester la connexion.
2. Sur `anifowoche-db` > *Backups* : backup quotidien à **03:00 UTC** (`0 3 * * *`),
   rétention **14**.
3. Lancer un premier backup manuel et vérifier sa présence dans le bucket.

## 4. Service backend

Dans le projet `anifowoche`, créer un service *Application* **anifowoche-backend** :

| Paramètre | Valeur |
|---|---|
| Provider | GitHub |
| Repository | `Zelofane22/ANIFOWOCHE-E-commerce` |
| Branche | branche de prod (`main`) |
| Build Type | Dockerfile |
| Build Path | `code/backend` |
| Dockerfile Path | `Dockerfile` |
| Auto Deploy | activé |

- Ne **pas** définir l'argument de build `INSTALL_DEV` (dépendances de dev exclues de l'image).
- *Environment* : coller le contenu de [`code/backend/.env.prod.example`](../code/backend/.env.prod.example)
  rempli (`DATABASE_URL` = URL interne de l'étape 2).
  Ne pas oublier `CLOUDINARY_FOLDER=Prod-anifowoche` : sans cette variable, les uploads de la prod
  partiraient dans le dossier de dev (`dev-anifowoche`, valeur par défaut).
- *Domains* : `api.anifowoche.com`, container port **8000**, HTTPS avec **Let's Encrypt**.

Au démarrage, le CMD (`entrypoint.sh`) applique `migrate`, `create_default_superuser`,
`collectstatic` puis lance gunicorn.

## 5. Tâches planifiées

Sur `anifowoche-backend` > *Schedules*, créer (heures UTC, identiques à
`.github/workflows/subscriptions-daily.yml`) :

| Cron | Commande |
|---|---|
| `0 8 * * *` | `python manage.py send_abandoned_cart_reminders` |
| `5 8 * * *` | `python manage.py remind_expiring_subscriptions` |
| `10 8 * * *` | `python manage.py expire_subscriptions` |

Tester chaque tâche une fois avec *Run now* et vérifier les logs.

## 6. Migration des données depuis Render

1. Mettre le site en maintenance (plus aucune écriture sur la base Render).
2. Dumper la base Render (URL externe, depuis le dashboard Render) :

   ```bash
   pg_dump "<RENDER_EXTERNAL_URL>" --format=custom --no-owner --no-privileges -f render.dump
   ```

3. Copier le dump sur le VPS (`scp render.dump root@<IP_VPS>:/root/`).
4. Restaurer dans le conteneur PostgreSQL Dokploy :

   ```bash
   docker ps --filter name=anifowoche-db     # repérer <conteneur_db>
   docker cp render.dump <conteneur_db>:/tmp/
   docker exec <conteneur_db> pg_restore --no-owner --no-privileges -U <user> -d <db> /tmp/render.dump
   ```

5. Redéployer `anifowoche-backend` (applique les éventuelles migrations manquantes).
6. Comparer le nombre de lignes entre Render et le VPS pour les tables commandes,
   produits et utilisateurs (ex. `SELECT count(*) FROM orders_order;`).

## 7. Bascule

1. DNS : enregistrement **A** `api.anifowoche.com` → IP du VPS.
2. Vercel : `VITE_API_BASE_URL=https://api.anifowoche.com`, puis *Redeploy*.
3. FedaPay : URL du webhook → `https://api.anifowoche.com/api/payments/webhook/`.
4. Meta / WhatsApp : mettre à jour l'URL du webhook si configuré.
5. Vérifier : connexion, panier, paiement sandbox, admin, upload d'image (Cloudinary).

## 8. Après validation

1. Désactiver les workflows `.github/workflows/db-backup.yml` et
   `.github/workflows/subscriptions-daily.yml`, puis supprimer le secret GitHub
   `RENDER_DATABASE_URL`.
2. Passer `SECURE_HSTS_SECONDS=31536000` dans l'environnement Dokploy et redéployer.
3. Suspendre les services Render, puis les supprimer après quelques jours sans incident.

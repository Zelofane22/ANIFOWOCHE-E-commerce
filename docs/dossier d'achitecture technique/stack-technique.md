# 🛠️ Stack technique

[← Retour au README](../README.md)

## Vue d'ensemble

| Couche | Technologie | Version cible | Rôle |
|--------|-------------|----------------|------|
| Frontend | React + React Router + Axios | React 19+ / React Router 8+ | Interface utilisateur (SPA) |
| UI / Style | Tailwind CSS | v4 | Design system responsive |
| Build / dev server | Vite | v8 | Bundler frontend (Rolldown) |
| Backend | Django + Django REST Framework | Django 6+ | API REST, logique métier |
| Base de données | PostgreSQL | v18+ | Stockage persistant |
| Authentification | JWT (djangorestframework-simplejwt) | — | Sessions client sécurisées |
| Paiement | FedaPay API / KkiaPay API | — | MTN Money, Moov, Visa/MC |
| Monitoring | Sentry (`sentry-sdk` + `@sentry/react`) | — | Erreurs & performance backend/frontend (actif seulement si DSN fourni) |
| Runtime backend | Python | 3.13+ | Exécution Django |
| Runtime frontend | Node.js | 24+ (LTS) | Build/CI frontend |
| Hébergement backend (prod) | VPS Hostinger + Dokploy | Docker + PostgreSQL | API Django + PostgreSQL de production (`api.anifowoche.com`) |
| Hébergement backend (dev) | Render | Blueprint + PostgreSQL | API Django + PostgreSQL de développement |
| Hébergement frontend | Vercel | Hobby tier | Build React/Vite |
| Médias | Cloudinary | — | Dossier `Prod-anifowoche/` (prod) · `dev-anifowoche/` (dev) via `CLOUDINARY_FOLDER` |

> Versions vérifiées sur PyPI/npm début juillet 2026. Python 3.12 et Node 20 sont en fin de support (EOL) — 3.13/24 LTS évitent une migration de rattrapage en urgence.

## Architecture applicative

L'application suit une architecture découplée : le frontend React communique exclusivement avec le backend Django via une API REST JSON. Le backend gère la logique métier, l'authentification JWT et les appels aux passerelles de paiement. PostgreSQL assure la persistance. Le schéma complet de la base de données est maintenu dans [base-de-donnees.drawio](base-de-donnees.drawio) (diagramme draw.io, ouvrable avec diagrams.net).

- **Frontend (React)** : Pages Accueil, Catalogue, Produit, Panier, Commande, Compte · State management (Context API ou Zustand) · Axios pour les appels API
- **Backend (Django)** : API `/products/` `/orders/` `/payments/` `/users/` `/delivery/` · ORM Django → PostgreSQL · Authentification JWT
- **Externe** : FedaPay / KkiaPay (paiement) · VPS Hostinger/Dokploy (backend + PostgreSQL de prod) · Render (backend + PostgreSQL de dev) · Cloudinary (médias) · Vercel (frontend) · WhatsApp Business (notifications) · Sentry (monitoring erreurs/performance, un projet Django + un projet React)

## Déploiement : Hostinger (prod) + Render (dev) + Vercel

| Plateforme | Ce qu'elle héberge | Déclenchement |
|-----------------|-------------------|---------------------|
| VPS Hostinger (Dokploy) | **Production** : backend Django (API REST) + PostgreSQL | Build du Dockerfile depuis GitHub (branche `main`) — voir [deploiement-dokploy.md](../deploiement-dokploy.md) |
| Render | **Développement** : backend Django (API REST) + PostgreSQL | Déploiement via Blueprint `render.yaml` connecté au repo GitHub |
| Vercel | Frontend React (build Vite) | Déploiement auto sur push `main` (intégration GitHub native) |

Détails complets du pipeline CI/CD et des variables d'environnement : [docs/ci-cd.md](ci-cd.md).

> La migration de la production vers un VPS Hostinger (Dokploy) est effectuée. Render (tier gratuit, avec mise en veille) ne sert plus qu'à l'environnement de développement. Vercel sert le frontend statique.

## Outils de développement & communication

| Outil | Usage | Coût |
|-------|-------|------|
| GitHub + GitHub Projects | Versionnage du code + backlog Agile (kanban) | Gratuit |
| VS Code | Éditeur de code principal | Gratuit |
| Postman / Thunder Client | Test des endpoints API Django | Gratuit |
| WhatsApp Business | Communication avec le père + support client + notifications livraison | Gratuit |
| Canva | Visuels produits, bannières, posts WhatsApp | Gratuit |

**Coût mensuel total MVP : 0 €/mois** (hors frais de transaction FedaPay à la vente)

## Améliorations envisagées — Phase 2

| Évolution | Rôle | Pourquoi pas au MVP |
|-----------|------|----------------------|
| Redis + Celery | Broker asynchrone pour les webhooks FedaPay/KkiaPay et les notifications SMS/WhatsApp ; cache applicatif si le trafic le justifie | Auth JWT stateless → pas besoin de sessions serveur ; cache mémoire Django suffisant au trafic actuel ; ajouter un service Redis augmente la complexité et peut sortir du budget MVP |

À réévaluer une fois le trafic réel observé après le lancement beta (voir [docs/sprints/planning.md](sprints/planning.md) — Sprint 4).

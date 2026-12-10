// Offres vendeur affichées sur le site vitrine seller.anifowoche.com.
// Source : docs/ANIFOWOCHE_boutique/Espace vendeur/Cadrage/04-modele-economique.md
// Les limites (produits, commandes, prix) doivent rester alignées avec
// code/backend/apps/sellers/limits.py (PLAN_LIMITS).

export const BUSINESS_TRANSACTION_FEES =
  "Frais par paiement en ligne : FedaPay 1,8 % + commission ANIFOWOCHE 1 %, soit 2,8 % du montant payé.";
export const BUSINESS_TRANSACTION_FEES_NOTE =
  "Ces frais sont distincts de l'abonnement Business (15 000 F/mois). La commission est suivie à titre estimatif et n'est pas prélevée automatiquement à ce stade.";

export const SELLER_PLANS = [
  {
    code: "FREE",
    name: "Gratuit",
    tagline: "Découvrir",
    audience: "Pour tester la plateforme et créer votre première vitrine.",
    price: 0,
    maxProducts: 50,
    maxOrders: 5,
    cta: "Créer ma boutique",
    features: [
      "50 produits actifs",
      "5 commandes par mois",
      "Vitrine publique (identité ANIFOWOCHE affichée)",
      "Bouton WhatsApp sur la boutique",
      "Gestion basique des commandes",
      "Métriques de base : chiffre d'affaires et nombre de commandes",
    ],
  },
  {
    code: "STARTER",
    name: "Starter",
    tagline: "Vendre",
    audience: "Pour le petit vendeur actif qui veut gagner du temps.",
    price: 5000,
    promoPrice: 2000,
    promoMonths: 3,
    maxProducts: 100,
    maxOrders: 100,
    cta: "Choisir Starter",
    includes: "Tout le plan Gratuit, plus :",
    features: [
      "100 produits actifs",
      "100 commandes par mois",
      "Statistiques essentielles : revenu du mois",
      "Évolution des revenus sur 7 jours, 30 jours et 3 mois",
      "Produits éligibles au catalogue anifowoche.com",
    ],
  },
  {
    code: "PRO",
    name: "Pro",
    tagline: "Mieux vendre et piloter",
    audience: "Pour la boutique structurée qui veut grandir.",
    price: 10000,
    maxProducts: null,
    maxOrders: null,
    highlight: true,
    cta: "Choisir Pro",
    includes: "Tout le plan Starter, plus :",
    features: [
      "Produits et commandes illimités",
      "Statistiques avancées : taux de commandes validées, taux de conversion",
      "Évolution des paiements mois par mois",
      "Répartition des ventes par produit",
      "Export des statistiques",
      "Multi-utilisateurs (équipe)",
      "Relances clients",
    ],
  },
  {
    code: "BUSINESS",
    name: "Business",
    tagline: "Développer son activité avec ANIFOWOCHE",
    audience: "Pour le commerce avec équipe qui vend sur la marketplace.",
    price: 15000,
    maxProducts: null,
    maxOrders: null,
    comingSoon: true,
    cta: "Bientôt disponible",
    includes: "Tout le plan Pro, plus :",
    features: [
      "Référencement SEO de vos produits",
      "Paiement Mobile Money et carte bancaire : FedaPay 1,8 % + ANIFOWOCHE 1 % (2,8 % au total)",
      "Livraison prise en charge : un livreur récupère le produit chez vous",
      "Commandes centralisées via la marketplace ANIFOWOCHE",
      "Lien dédié anifowoche.com/seller/votre-boutique",
      "Gestion des promotions et codes promo",
    ],
    note: "Vérification du vendeur requise : pièce d'identité et signature numérique d'un contrat, pour protéger vendeurs et acheteurs.",
  },
];

// Tableau comparatif : true / false / texte.
export const PLAN_COMPARISON = [
  {
    group: "Catalogue et commandes",
    rows: [
      { label: "Produits actifs", values: ["50", "100", "Illimités", "Illimités"] },
      { label: "Commandes par mois", values: ["5", "100", "Illimitées", "Illimitées"] },
      { label: "Vitrine publique avec lien partageable", values: [true, true, true, true] },
      { label: "Bouton WhatsApp", values: [true, true, true, true] },
      { label: "Gestion des commandes", values: ["Basique", true, true, true] },
      { label: "Visibilité sur le catalogue anifowoche.com", values: [false, true, true, true] },
    ],
  },
  {
    group: "Pilotage",
    rows: [
      { label: "Chiffre d'affaires et nombre de commandes", values: [true, true, true, true] },
      { label: "Revenus du mois et évolution (7 j, 30 j, 3 mois)", values: [false, true, true, true] },
      { label: "Taux de commandes validées et de conversion", values: [false, false, true, true] },
      { label: "Évolution des paiements et ventes par produit", values: [false, false, true, true] },
      { label: "Export des statistiques", values: [false, false, true, true] },
    ],
  },
  {
    group: "Croissance",
    rows: [
      { label: "Multi-utilisateurs (équipe)", values: [false, false, true, true] },
      { label: "Outils promotionnels et codes promo", values: [false, false, false, true] },
      { label: "Relances clients", values: [false, false, true, true] },
    ],
  },
  {
    group: "Marketplace ANIFOWOCHE (Business)",
    rows: [
      { label: "Référencement SEO des produits", values: [false, false, false, true] },
      { label: "Paiement Mobile Money et carte (2,8 % au total)", values: [false, false, false, true] },
      { label: "Livraison prise en charge", values: [false, false, false, true] },
      { label: "Commandes centralisées via la marketplace", values: [false, false, false, true] },
    ],
  },
];

export function formatXof(amount) {
  return `${new Intl.NumberFormat("fr-FR").format(amount)} F`;
}

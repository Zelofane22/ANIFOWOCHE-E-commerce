// Métadonnées des pages légales, centralisées pour que les trois documents
// (confidentialité, cookies, CGU, CGV) restent cohérents. Les champs entre
// crochets doivent être remplacés par les informations officielles de
// l'éditeur avant mise en production.

export const LEGAL_UPDATED_AT = "8 décembre 2026";
export const LEGAL_UPDATED_AT_ISO = "2026-12-08";

export const COMPANY = {
  brand: "ANIFOWOCHE",
  legalName: "ANIFOWOCHE",
  rccm: "RCCM BR/COT/16 A 29 66 8",
  ifu: "12 01 64 36 17 40 5",
  address: "Quartier Sènadé, Cotonou, Bénin",
  email: "contact@anifowoche.com",
  phone: "+330751176373",
  privacyEmail: "contact@anifowoche.com",
  host: "Hostinger International Ltd, 61 Lordou Vironos Street, 6023 Larnaca, Chypre",
  siteUrl: "https://anifowoche.com",
  country: "Bénin",
  jurisdiction: "tribunaux compétents de Cotonou",
  // Numéro de récépissé de déclaration / d'autorisation délivré par l'APDP
  // (Code du numérique, art. 405 et 407). Affiché dès qu'il est renseigné.
  apdpReference: "",
};

// Autorité de contrôle (Code du numérique, Livre V, art. 462 et suivants).
export const APDP = {
  name: "Autorité de Protection des Données à caractère Personnel (APDP)",
  url: "https://apdp.bj",
};

// Prestataires (sous-traitants) recevant des données personnelles et pays
// d'établissement — base de l'information sur les transferts hors du Bénin
// (Code du numérique, art. 391, 392 et 415). À tenir à jour à chaque ajout.
export const SUBPROCESSORS = [
  { name: "Hostinger", role: "Hébergement du site et de la base de données", country: "Chypre (Union européenne)" },
  { name: "Render", role: "Hébergement de l'API et de la base de données", country: "États-Unis" },
  { name: "Vercel", role: "Diffusion du site web", country: "États-Unis" },
  { name: "Cloudinary", role: "Hébergement des images produits et boutiques", country: "États-Unis" },
  { name: "Resend", role: "Envoi des e-mails (commandes, compte, relances)", country: "États-Unis" },
  { name: "Sentry", role: "Diagnostic des erreurs techniques (sans nom ni coordonnées)", country: "États-Unis" },
  { name: "FedaPay", role: "Encaissement des paiements Mobile Money et carte", country: "Bénin" },
];

export const LEGAL_PAGES = [
  {
    path: "/confidentialite",
    label: "Politique de confidentialité",
    shortLabel: "Confidentialité",
    description:
      "Quelles données ANIFOWOCHE collecte, pourquoi, combien de temps et comment exercer vos droits.",
  },
  {
    path: "/cookies",
    label: "Politique de cookies",
    shortLabel: "Cookies",
    description:
      "Les cookies et stockages locaux utilisés par ANIFOWOCHE, leur finalité et comment les gérer.",
  },
  {
    path: "/conditions-generales",
    label: "Conditions générales d'utilisation",
    shortLabel: "CGU",
    description:
      "Les règles d'utilisation du site ANIFOWOCHE, de l'espace client et de l'espace vendeur.",
  },
  {
    path: "/conditions-generales-de-vente",
    label: "Conditions générales de vente",
    shortLabel: "CGV",
    description:
      "Prix, commande, paiement, livraison, retours et garanties applicables aux achats sur ANIFOWOCHE.",
  },
];

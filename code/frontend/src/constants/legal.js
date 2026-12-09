// Métadonnées des pages légales, centralisées pour que les trois documents
// (confidentialité, cookies, CGU) restent cohérents. Les champs entre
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
};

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
];

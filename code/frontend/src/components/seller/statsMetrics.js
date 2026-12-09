// Descriptions affichées par les bulles « ? » de la page Statistiques.
// Elles reprennent les calculs du endpoint /api/seller/dashboard/.
export const METRIC_INFO = {
  revenue:
    "Somme des commandes non annulées passées sur la période. La variation compare avec la période précédente de même durée.",
  orders:
    "Nombre de commandes reçues sur la période, commandes annulées comprises. La variation compare avec la période précédente.",
  avgOrder:
    "Chiffre d'affaires divisé par le nombre de commandes non annulées de la période.",
  validation:
    "Part des commandes de la période qui n'ont pas été annulées.",
  dailyAverage:
    "Chiffre d'affaires moyen sur les jours où vous avez vendu au moins une fois. Les jours sans vente ne sont pas comptés.",
  revenueChart:
    "Chiffre d'affaires des commandes non annulées, jour par jour (mois par mois au-delà de 3 mois).",
  statusBreakdown:
    "Répartition de toutes vos commandes selon leur statut actuel, toutes périodes confondues.",
  activityDays:
    "Nombre de commandes reçues sur la période selon le jour de la semaine. La barre foncée marque le jour où vos clients commandent le plus.",
  activityHours:
    "Nombre de commandes reçues sur la période selon l'heure de la journée. La barre foncée marque l'heure de pointe.",
  topProducts:
    "Les 5 produits qui ont rapporté le plus sur la période (commandes annulées exclues), avec leur variation par rapport à la période précédente.",
  categories:
    "Chiffre d'affaires de la période par catégorie de produits, avec sa part du total et sa variation.",
};

import { useEffect, useState } from "react";
import { checkShopSlugAvailability } from "../../../api/seller/shop.js";

const DEBOUNCE_MS = 400;

/**
 * Vérifie (avec délai) la disponibilité d'un lien boutique.
 * @returns {"idle"|"checking"|"available"|"taken"|"unknown"}
 */
export function useSlugAvailability(slug) {
  // Résultat de la dernière vérification, indexé par le slug demandé : le
  // statut « checking » se déduit d'un résultat qui ne correspond pas encore
  // au slug courant (pas de setState synchrone dans l'effet).
  const [result, setResult] = useState({ slug: "", status: "idle" });

  useEffect(() => {
    if (!slug) return undefined;
    let cancelled = false;
    const timer = setTimeout(() => {
      checkShopSlugAvailability(slug)
        .then((data) => {
          if (!cancelled) setResult({ slug, status: data.available ? "available" : "taken" });
        })
        .catch(() => {
          if (!cancelled) setResult({ slug, status: "unknown" });
        });
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [slug]);

  if (!slug) return "idle";
  return result.slug === slug ? result.status : "checking";
}

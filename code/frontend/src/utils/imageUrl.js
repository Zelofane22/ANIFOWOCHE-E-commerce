// Optimisation des images Cloudinary : format moderne (f_auto → WebP/AVIF),
// compression adaptée (q_auto) et largeur plafonnée (c_limit) pour ne jamais
// transférer plus de pixels que nécessaire à l'affichage.
// Les URLs non-Cloudinary (ex. /media/ en dev local) sont renvoyées telles quelles.
const CLOUDINARY_UPLOAD_SEGMENT = "/image/upload/";

// Côté par défaut d'une vignette produit carrée.
export const DEFAULT_SQUARE_WIDTH = 600;

/**
 * Construit une URL Cloudinary optimisée.
 *
 * `square: true` complète l'image en carré sur fond blanc (`c_pad`) au lieu de
 * la rogner : c'est ce qui évite l'effet « trop zoomé » quand une photo paysage
 * est affichée dans une vignette carrée.
 */
export function optimizedImage(url, width, { square = false } = {}) {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes(CLOUDINARY_UPLOAD_SEGMENT)) {
    return url;
  }

  let transformations = "f_auto,q_auto";
  if (square) {
    const side = width || DEFAULT_SQUARE_WIDTH;
    transformations = `f_auto,q_auto,w_${side},h_${side},c_pad,b_white`;
  } else if (width) {
    transformations = `f_auto,q_auto,w_${width},c_limit`;
  }

  return url.replace(CLOUDINARY_UPLOAD_SEGMENT, `${CLOUDINARY_UPLOAD_SEGMENT}${transformations}/`);
}

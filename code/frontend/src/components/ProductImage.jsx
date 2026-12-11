import { useState } from "react";
import { optimizedImage } from "../utils/imageUrl.js";

export const PLACEHOLDER_IMAGE = "/assets/images/placeholder.svg";

// Image produit avec repli progressif : URL Cloudinary optimisée → URL d'origine
// → placeholder. Couvre les 404 (asset supprimé, transformation non supportée)
// qui renvoient une page HTML et déclenchent un blocage ERR_BLOCKED_BY_ORB.
//
// `square` (activé par défaut) affiche la photo dans un cadre carré sans rognage :
// Cloudinary complète l'image sur fond blanc (c_pad) et le CSS la contient
// (object-contain). Une photo paysage ou portrait n'apparaît donc plus « zoomée ».
// Passer `square={false}` pour un usage non carré (bannière, avatar, mosaïque).
export default function ProductImage({
  src,
  alt = "",
  width,
  square = true,
  className = "",
  ...rest
}) {
  const candidates = [];
  if (src) {
    const optimized = optimizedImage(src, width, { square });
    candidates.push(optimized);
    if (optimized !== src) candidates.push(src);
  }
  candidates.push(PLACEHOLDER_IMAGE);

  const [stage, setStage] = useState(0);
  const current = candidates[Math.min(stage, candidates.length - 1)];
  const fitClass = square ? "object-contain" : "";

  return (
    <img
      src={current}
      alt={alt}
      loading="lazy"
      className={[fitClass, className].filter(Boolean).join(" ")}
      onError={() => setStage((s) => s + 1)}
      {...rest}
    />
  );
}

import { useEffect, useState } from "react";

// Au-delà de cette position vers le bas, on masque.
const HIDE_AFTER = 96;
// Amplitude minimale de scroll avant de (dé)masquer (évite le tremblement).
const HIDE_DELTA = 6;

/**
 * `true` quand la personne scrolle vers le bas au-delà du seuil, `false` dès
 * qu'elle remonte ou revient en haut de page.
 *
 * Listener passif throttlé en requestAnimationFrame : on ne déclenche qu'un
 * re-render par frame au maximum, et jamais pendant un scroll immobile.
 */
export default function useHideOnScroll() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;

      if (y <= HIDE_AFTER) {
        setHidden(false);
      } else if (delta > HIDE_DELTA) {
        setHidden(true);
      } else if (delta < -HIDE_DELTA) {
        setHidden(false);
      }
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return hidden;
}

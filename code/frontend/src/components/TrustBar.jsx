import { useEffect, useState } from "react";
import useMediaQuery from "../hooks/useMediaQuery.js";
import { useSiteConfig } from "../context/useSiteConfig.js";

// Arguments affichés tant que l'admin Apparence n'a rien configuré.
const DEFAULT_LABELS = [
  "Livraison sous 48h",
  "Paiement MTN, Moov, Visa",
  "Produits vérifiés",
  "Support WhatsApp",
];

// Icônes au trait, associées par position aux arguments.
const ICONS = [
  // Camion de livraison.
  "M3 7h11v8H3zM14 10h4l3 3v2h-7M6.5 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  // Carte bancaire.
  "M3 6h18v12H3zM3 10h18M7 15h3",
  // Bouclier coché.
  "M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Zm-3 9 2 2 4-4",
  // Bulle de discussion.
  "M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.5A9 9 0 1 1 21 12Z",
];

// Durée d'affichage d'un argument sur mobile (rotation verticale type Joybuy).
const ROTATE_MS = 4500;
const DESKTOP_QUERY = "(min-width: 768px)";

// Masquage au scroll : au-delà de cette position vers le bas, la barre sort.
const HIDE_AFTER = 96;
// Amplitude minimale de scroll avant de (dé)masquer (évite le tremblement).
const HIDE_DELTA = 6;

function TrustIcon({ path }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
      className="shrink-0"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
  );
}

function TrustItem({ label, path }) {
  return (
    <span className="flex min-w-0 max-w-full items-center gap-1.5 text-[11px] font-semibold tracking-wide text-white md:gap-2 md:text-xs">
      <span className="text-brand">
        <TrustIcon path={path} />
      </span>
      <span className="truncate">{label}</span>
    </span>
  );
}

/**
 * Barre d'arguments de confiance collée en haut de toutes les pages.
 * Inspirée de la `benefitBar` de Joybuy : bandeau sombre très fin, icônes
 * monochromes et libellés courts ; sur mobile les arguments défilent
 * verticalement un par un, sur desktop ils s'affichent sur une seule ligne.
 * Elle glisse hors écran quand on descend et revient dès qu'on remonte.
 */
export default function TrustBar() {
  const { theme } = useSiteConfig();
  const labels = theme?.trust_arguments?.length ? theme.trust_arguments : DEFAULT_LABELS;
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const [active, setActive] = useState(0);
  const [hidden, setHidden] = useState(false);

  // Rotation uniquement quand les arguments ne tiennent pas sur une ligne.
  useEffect(() => {
    if (isDesktop || labels.length < 2) return undefined;
    const timer = window.setInterval(
      () => setActive((index) => (index + 1) % labels.length),
      ROTATE_MS
    );
    return () => window.clearInterval(timer);
  }, [isDesktop, labels.length]);

  // Masquage au scroll vers le bas. On ne fait que translater la barre (et
  // remonter la navbar via --trustbar-offset) : aucun reflow, donc aucun saut
  // du contenu sous la barre.
  useEffect(() => {
    const root = document.documentElement;
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;

      if (y <= HIDE_AFTER) {
        root.classList.remove("trustbar-hidden");
        setHidden(false);
      } else if (delta > HIDE_DELTA) {
        root.classList.add("trustbar-hidden");
        setHidden(true);
      } else if (delta < -HIDE_DELTA) {
        root.classList.remove("trustbar-hidden");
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
      root.classList.remove("trustbar-hidden");
    };
  }, []);

  // La liste peut rétrécir si la config change : on reste dans les bornes.
  const current = active % labels.length;

  return (
    <aside
      aria-label="Nos engagements"
      className={`sticky top-0 z-40 border-b border-white/10 bg-charcoal text-white transition-transform duration-300 ease-out motion-reduce:transition-none ${
        hidden ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="mx-auto flex h-[var(--trustbar-h)] max-w-7xl items-center justify-center overflow-hidden px-4">
        {isDesktop ? (
          <ul className="flex items-center">
            {labels.map((label, i) => (
              <li key={`${label}-${i}`} className="flex items-center">
                {i > 0 && (
                  <span aria-hidden="true" className="mx-3 h-3.5 w-px shrink-0 bg-white/25 lg:mx-5" />
                )}
                <TrustItem label={label} path={ICONS[i % ICONS.length]} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="h-full w-full overflow-hidden">
            <div
              className="flex flex-col transition-transform duration-500 ease-out motion-reduce:transition-none"
              style={{ transform: `translateY(calc(var(--trustbar-h) * -${current}))` }}
            >
              {labels.map((label, i) => (
                <span
                  key={`${label}-${i}`}
                  className="flex h-[var(--trustbar-h)] shrink-0 items-center justify-center"
                >
                  <TrustItem label={label} path={ICONS[i % ICONS.length]} />
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

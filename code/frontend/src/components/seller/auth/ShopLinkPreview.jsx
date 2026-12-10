/**
 * Aperçu d'un partage WhatsApp du lien boutique : c'est le geste central du
 * vendeur (partager son lien, recevoir la commande dans la discussion).
 * Pendant l'inscription, l'aperçu se remplit avec ce que le vendeur saisit.
 */
const WA_THREAD = "#0B141A";
const WA_OUT = "#005C4B";
const WA_IN = "#202C33";

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function ShopLinkPreview({ shopName, city, description, url, customerMessage, time = "09:41" }) {
  const name = shopName?.trim() || "Votre boutique";
  const place = city?.trim();
  const summary = description?.trim() || "Catalogue, prix et commande en un lien.";

  return (
    <figure
      aria-label={`Aperçu du lien ${url} partagé sur WhatsApp`}
      className="w-full max-w-sm overflow-hidden rounded-2xl shadow-2xl shadow-black/40 ring-1 ring-white/10"
      style={{ backgroundColor: WA_THREAD }}
    >
      <div className="flex items-center gap-3 border-b border-white/5 px-4 py-3" style={{ backgroundColor: WA_IN }}>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white/80">
          CL
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white">Cliente</p>
          <p className="text-xs text-white/50">en ligne</p>
        </div>
      </div>

      <div className="space-y-2 px-3 py-4">
        <div className="ml-auto max-w-[88%] rounded-lg rounded-tr-none p-1 text-white" style={{ backgroundColor: WA_OUT }}>
          <div className="overflow-hidden rounded-md bg-black/20">
            <div className="flex items-center gap-3 p-2.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-brand text-base font-extrabold text-ink">
                {initials(name) || "B"}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{name}</p>
                <p className="line-clamp-2 text-xs leading-snug text-white/70">
                  {place ? `${place} · ` : ""}
                  {summary}
                </p>
              </div>
            </div>
          </div>
          <p className="break-all px-1.5 pt-1.5 text-[13px] leading-snug text-[#53BDEB]">{url}</p>
          <p className="px-1.5 pb-0.5 text-right text-[10px] text-white/55">{time} ✓✓</p>
        </div>

        {customerMessage && (
          <div className="max-w-[80%] rounded-lg rounded-tl-none px-2.5 py-1.5 text-white" style={{ backgroundColor: WA_IN }}>
            <p className="text-[13px] leading-snug">{customerMessage}</p>
            <p className="text-right text-[10px] text-white/45">09:43</p>
          </div>
        )}
      </div>
      <figcaption className="sr-only">Exemple de discussion WhatsApp avec le lien de la boutique.</figcaption>
    </figure>
  );
}

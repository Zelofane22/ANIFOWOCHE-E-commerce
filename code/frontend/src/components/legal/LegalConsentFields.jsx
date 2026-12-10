import { Link } from "react-router";

const linkClass = "font-semibold text-brand-dark underline underline-offset-2 hover:text-brand";

// Cases à cocher affichées à l'inscription (client et vendeur) : information
// au moment de la collecte et acceptation des CGU / politique de
// confidentialité (Code du numérique, art. 390 et 415), plus, côté client,
// l'opposition aux relances commerciales proposée dès la collecte (art. 333).
export default function LegalConsentFields({
  acceptTerms,
  onAcceptTermsChange,
  marketingOptOut,
  onMarketingOptOutChange,
  idPrefix = "register",
}) {
  return (
    <div className="mt-1 flex flex-col gap-2 text-xs leading-relaxed text-ink/70">
      <label htmlFor={`${idPrefix}-accept-terms`} className="flex items-start gap-2">
        <input
          id={`${idPrefix}-accept-terms`}
          type="checkbox"
          required
          checked={acceptTerms}
          onChange={(e) => onAcceptTermsChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
        />
        <span>
          J'accepte les{" "}
          <Link to="/conditions-generales" target="_blank" className={linkClass}>
            conditions générales d'utilisation
          </Link>{" "}
          et j'ai pris connaissance de la{" "}
          <Link to="/confidentialite" target="_blank" className={linkClass}>
            politique de confidentialité
          </Link>
          .
        </span>
      </label>
      {onMarketingOptOutChange && (
        <label htmlFor={`${idPrefix}-marketing-opt-out`} className="flex items-start gap-2">
          <input
            id={`${idPrefix}-marketing-opt-out`}
            type="checkbox"
            checked={marketingOptOut}
            onChange={(e) => onMarketingOptOutChange(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
          />
          <span>
            Je ne souhaite pas recevoir de rappels de panier ni d'offres par e-mail (modifiable à
            tout moment via le lien présent dans chaque e-mail).
          </span>
        </label>
      )}
      <p>
        Vos données servent à gérer votre compte et vos commandes. Elles peuvent être hébergées hors
        du Bénin par nos prestataires. Vous disposez d'un droit d'accès, de rectification,
        d'effacement et d'opposition : voir la{" "}
        <Link to="/confidentialite" target="_blank" className={linkClass}>
          politique de confidentialité
        </Link>
        .
      </p>
    </div>
  );
}

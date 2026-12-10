import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { unsubscribeFromMarketing } from "../../api/notifications.js";
import Seo from "../../components/Seo.jsx";
import { extractErrorMessage } from "../../utils/apiError.js";

// Désinscription des relances commerciales depuis le lien d'un e-mail
// (Code du numérique, art. 333 et 440). L'opposition n'est enregistrée
// qu'après un clic explicite : les antivirus de messagerie qui pré-ouvrent les
// liens ne désinscrivent donc personne par erreur.
export default function Unsubscribe() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);

  const handleConfirm = async () => {
    setStatus("loading");
    setError(null);
    try {
      await unsubscribeFromMarketing(token);
      setStatus("done");
    } catch (err) {
      setError(extractErrorMessage(err));
      setStatus("idle");
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12 md:py-16">
      <Seo title="Se désinscrire des relances" path="/desinscription" />
      <div className="rounded-2xl border border-black/10 bg-white p-6 text-center shadow-sm md:p-8">
        <h1 className="text-xl font-bold text-ink md:text-2xl">Relances par e-mail</h1>
        {status === "done" ? (
          <p className="mt-4 text-sm leading-relaxed text-ink/75">
            C'est noté : vous ne recevrez plus de rappels de panier ni d'offres par e-mail. Les
            e-mails liés à vos commandes et à votre compte restent envoyés.
          </p>
        ) : !token ? (
          <p className="mt-4 text-sm leading-relaxed text-ink/75">
            Ce lien de désinscription est incomplet. Utilisez le lien présent en bas de l'e-mail reçu
            ou écrivez-nous depuis la page de contact.
          </p>
        ) : (
          <>
            <p className="mt-4 text-sm leading-relaxed text-ink/75">
              Confirmez-vous ne plus vouloir recevoir de rappels de panier ni d'offres commerciales
              par e-mail ?
            </p>
            {error && <p className="mt-4 text-sm font-medium text-red-700">{error}</p>}
            <button
              type="button"
              onClick={handleConfirm}
              disabled={status === "loading"}
              className="mt-6 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-medium disabled:opacity-60"
            >
              {status === "loading" ? "Enregistrement…" : "Confirmer la désinscription"}
            </button>
          </>
        )}
        <p className="mt-6 text-xs text-ink/60">
          En savoir plus : <Link to="/confidentialite" className="font-semibold text-brand-dark underline-offset-2 hover:underline">politique de confidentialité</Link>
        </p>
      </div>
    </div>
  );
}

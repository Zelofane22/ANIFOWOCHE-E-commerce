import { Link } from "react-router";
import { COMPANY } from "../../constants/legal.js";
import LegalLayout, { LegalList, LegalSection, LegalTable } from "./LegalLayout.jsx";

const SECTIONS = [
  { id: "definition", title: "Qu'est-ce qu'un cookie ?" },
  { id: "utilises", title: "Cookies et stockages utilisés" },
  { id: "audience", title: "Mesure d'audience" },
  { id: "tiers", title: "Cookies tiers" },
  { id: "gerer", title: "Gérer vos préférences" },
  { id: "duree", title: "Durée de conservation" },
  { id: "modifications", title: "Modifications de cette politique" },
  { id: "contact", title: "Nous contacter" },
];

export default function CookiesPolicy() {
  return (
    <LegalLayout
      title="Politique de cookies"
      description="Liste des cookies et stockages locaux utilisés par ANIFOWOCHE, leur finalité, leur durée et comment les gérer."
      path="/cookies"
      sections={SECTIONS}
      summary="ANIFOWOCHE n'utilise pas de cookies publicitaires. Les traceurs présents servent au fonctionnement du site (panier, connexion, sécurité) et à une mesure d'audience anonyme."
    >
      <LegalSection id="definition" title="Qu'est-ce qu'un cookie ?">
        <p>
          Un cookie est un petit fichier déposé par un site dans votre navigateur. Il permet de
          conserver des informations entre deux visites : votre panier, votre session de connexion
          ou la protection des formulaires. Le <strong className="font-semibold text-ink">stockage
          local</strong> (localStorage / sessionStorage) remplit une fonction similaire, sans être
          transmis automatiquement au serveur à chaque requête.
        </p>
      </LegalSection>

      <LegalSection id="utilises" title="Cookies et stockages utilisés">
        <p>Les traceurs suivants peuvent être enregistrés sur votre appareil :</p>
        <LegalTable
          caption="Cookies et stockages locaux utilisés par ANIFOWOCHE"
          headers={["Nom", "Finalité", "Type", "Durée"]}
          rows={[
            [
              "csrftoken",
              "Protection des formulaires contre les requêtes falsifiées (CSRF).",
              "Cookie — nécessaire",
              "1 an",
            ],
            [
              "sessionid",
              "Session sécurisée de l'interface d'administration Django.",
              "Cookie — nécessaire",
              "2 semaines",
            ],
            [
              "anifowoche_access_token",
              "Jeton d'authentification permettant de rester connecté à votre compte.",
              "Stockage local — nécessaire",
              "Jusqu'à la déconnexion ou l'expiration du jeton",
            ],
            [
              "anifowoche_refresh_token",
              "Renouvellement automatique de la connexion sans ressaisir vos identifiants.",
              "Stockage local — nécessaire",
              "Jusqu'à la déconnexion ou l'expiration du jeton",
            ],
            [
              "anifowoche_cart",
              "Mémorisation de votre panier entre deux visites.",
              "Stockage local — nécessaire",
              "Jusqu'à la suppression du panier",
            ],
            [
              "anifowoche_analytics_session",
              "Comptage des pages vues dans une même session, sans identifiant personnel.",
              "Stockage de session — mesure d'audience",
              "Le temps de l'onglet ouvert",
            ],
          ]}
        />
        <p>
          Les traceurs marqués « nécessaires » ne peuvent pas être désactivés sans empêcher le bon
          fonctionnement du panier, de la connexion ou du paiement.
        </p>
      </LegalSection>

      <LegalSection id="audience" title="Mesure d'audience">
        <p>
          Nous comptabilisons les pages consultées pour comprendre l'usage du site et améliorer le
          catalogue. Cette mesure repose sur un identifiant de session aléatoire, stocké uniquement
          le temps de votre visite. Il n'est ni revendu, ni utilisé pour du profilage publicitaire.
        </p>
      </LegalSection>

      <LegalSection id="tiers" title="Cookies tiers">
        <p>
          Lors d'un paiement, notre prestataire FedaPay peut déposer ses propres cookies pour
          sécuriser la transaction et lutter contre la fraude. Ces cookies sont soumis à la politique
          de confidentialité de FedaPay.
        </p>
        <p>
          Les images de produits sont servies par Cloudinary et les erreurs techniques sont remontées
          à Sentry ; ces services peuvent recevoir des données techniques (adresse IP, type de
          navigateur) mais ne déposent pas de cookie publicitaire sur ANIFOWOCHE.
        </p>
        <p>
          Nous n'utilisons ni régie publicitaire, ni pixel de réseau social, ni cookie de reciblage.
        </p>
      </LegalSection>

      <LegalSection id="gerer" title="Gérer vos préférences">
        <LegalList
          items={[
            "Vous pouvez supprimer ou bloquer les cookies depuis les réglages de votre navigateur (Chrome, Safari, Firefox, Edge). Le blocage total des cookies peut empêcher la connexion et le paiement.",
            "Pour vider le panier, supprimez les articles depuis la page Panier : le stockage local correspondant est alors effacé.",
            "La déconnexion depuis votre compte supprime les jetons de connexion enregistrés dans le navigateur.",
            "Pour supprimer toutes les données locales du site, utilisez l'option « Effacer les données de navigation » de votre navigateur en sélectionnant le site anifowoche.com.",
          ]}
        />
      </LegalSection>

      <LegalSection id="duree" title="Durée de conservation">
        <p>
          Les durées figurent dans le tableau ci-dessus. À l'expiration d'un cookie ou d'un jeton,
          celui-ci est supprimé par votre navigateur ou remplacé lors de votre prochaine visite.
        </p>
      </LegalSection>

      <LegalSection id="modifications" title="Modifications de cette politique">
        <p>
          Cette politique peut évoluer si de nouveaux services sont ajoutés au site. La date de
          dernière mise à jour figure en haut de la page. Nous vous invitons à la consulter
          régulièrement.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="Nous contacter">
        <p>
          Pour toute question sur les cookies ou vos données personnelles, écrivez à{" "}
          <a href={`mailto:${COMPANY.privacyEmail}`} className="font-semibold text-brand-dark underline-offset-2 hover:underline">
            {COMPANY.privacyEmail}
          </a>
          . Consultez également notre{" "}
          <Link to="/confidentialite" className="font-semibold text-brand-dark underline-offset-2 hover:underline">
            politique de confidentialité
          </Link>{" "}
          et nos{" "}
          <Link to="/conditions-generales" className="font-semibold text-brand-dark underline-offset-2 hover:underline">
            conditions générales d'utilisation
          </Link>
          .
        </p>
      </LegalSection>
    </LegalLayout>
  );
}

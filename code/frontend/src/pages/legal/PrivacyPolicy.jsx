import { Link } from "react-router";
import { APDP, COMPANY, SUBPROCESSORS } from "../../constants/legal.js";
import LegalLayout, {
  CompanyDetails,
  LegalList,
  LegalSection,
  LegalTable,
} from "./LegalLayout.jsx";

const SECTIONS = [
  { id: "responsable", title: "Qui est responsable de vos données ?" },
  { id: "donnees", title: "Quelles données collectons-nous ?" },
  { id: "finalites", title: "Pourquoi et sur quelle base légale ?" },
  { id: "destinataires", title: "Qui a accès à vos données ?" },
  { id: "conservation", title: "Combien de temps les conservons-nous ?" },
  { id: "transferts", title: "Transferts hors du Bénin" },
  { id: "droits", title: "Vos droits" },
  { id: "securite", title: "Comment nous sécurisons vos données" },
  { id: "cookies", title: "Cookies et stockage local" },
  { id: "mineurs", title: "Mineurs" },
  { id: "modifications", title: "Modifications de cette politique" },
  { id: "contact", title: "Nous contacter" },
];

export default function PrivacyPolicy() {
  return (
    <LegalLayout
      title="Politique de confidentialité"
      description="Comment ANIFOWOCHE collecte, utilise, conserve et protège vos données personnelles, et comment exercer vos droits."
      path="/confidentialite"
      sections={SECTIONS}
      summary="Cette politique explique quelles données personnelles sont traitées lorsque vous naviguez sur ANIFOWOCHE, créez un compte, passez commande ou vendez sur la plateforme, et quels sont vos droits."
    >
      <LegalSection id="responsable" title="Qui est responsable de vos données ?">
        <p>
          Le responsable du traitement est {COMPANY.brand}, éditeur du site{" "}
          <a href={COMPANY.siteUrl} className="font-semibold text-brand-dark underline-offset-2 hover:underline">
            {COMPANY.siteUrl}
          </a>
          , dont l'identité complète est indiquée ci-dessous.
        </p>
        <CompanyDetails />
        <p>
          Pour toute question relative à vos données personnelles, écrivez à{" "}
          <a href={`mailto:${COMPANY.privacyEmail}`} className="font-semibold text-brand-dark underline-offset-2 hover:underline">
            {COMPANY.privacyEmail}
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection id="donnees" title="Quelles données collectons-nous ?">
        <p>Nous ne collectons que les données nécessaires au fonctionnement du service :</p>
        <LegalList
          items={[
            <>
              <strong className="font-semibold text-ink">Compte client</strong> : nom, adresse e-mail,
              numéro de téléphone, mot de passe (conservé sous forme hachée, jamais en clair) et
              préférence de notification (WhatsApp, e-mail ou SMS).
            </>,
            <>
              <strong className="font-semibold text-ink">Commandes</strong> : produits commandés, montants,
              adresses et zones de livraison, notes de livraison, historique des commandes et demandes
              de retour.
            </>,
            <>
              <strong className="font-semibold text-ink">Panier non finalisé</strong> : e-mail du compte
              et articles du panier au moment du passage en caisse, pour pouvoir vous rappeler une
              commande non terminée.
            </>,
            <>
              <strong className="font-semibold text-ink">Paiements</strong> : les transactions sont
              traitées par notre prestataire de paiement FedaPay. Nous recevons un identifiant de
              transaction et le statut du paiement, mais ne stockons ni numéro de carte bancaire ni
              code Mobile Money.
            </>,
            <>
              <strong className="font-semibold text-ink">Compte vendeur</strong> : nom de la boutique,
              description, coordonnées professionnelles, informations d'identification et catalogue
              de produits.
            </>,
            <>
              <strong className="font-semibold text-ink">Échanges et avis</strong> : messages envoyés au
              support, avis et notes laissés sur les produits.
            </>,
            <>
              <strong className="font-semibold text-ink">Données techniques</strong> : adresse IP, type
              de navigateur, pages consultées, journaux d'erreurs et identifiant de session analytique.
            </>,
          ]}
        />
        <p>
          Certaines informations sont obligatoires pour créer un compte ou passer commande. Sans
          elles, nous ne sommes pas en mesure de traiter votre demande.
        </p>
      </LegalSection>

      <LegalSection id="finalites" title="Pourquoi et sur quelle base légale ?">
        <LegalTable
          caption="Finalités des traitements et bases légales associées"
          headers={["Finalité", "Base légale"]}
          rows={[
            ["Créer et gérer votre compte, authentifier votre connexion", "Exécution du contrat"],
            ["Traiter, payer, livrer et suivre vos commandes", "Exécution du contrat"],
            ["Gérer les retours et les remboursements", "Exécution du contrat"],
            ["Vous envoyer des notifications de commande (e-mail, SMS, WhatsApp)", "Exécution du contrat"],
            ["Répondre à vos demandes de support", "Intérêt légitime"],
            ["Prévenir la fraude et sécuriser la plateforme", "Intérêt légitime"],
            [
              "Vous rappeler par e-mail un panier non finalisé",
              "Intérêt légitime, avec droit d'opposition à l'inscription et dans chaque e-mail",
            ],
            ["Mesurer l'audience et améliorer le site", "Intérêt légitime"],
            ["Conserver la preuve de votre acceptation des CGU et de cette politique", "Obligation légale"],
            ["Conserver les factures et respecter nos obligations comptables", "Obligation légale"],
            ["Vous envoyer des offres commerciales", "Consentement (retirable à tout moment)"],
          ]}
        />
      </LegalSection>

      <LegalSection id="destinataires" title="Qui a accès à vos données ?">
        <p>
          Vos données sont accessibles aux personnes habilitées de {COMPANY.brand} et à nos
          prestataires, uniquement dans la limite de ce qui est nécessaire :
        </p>
        <LegalTable
          caption="Prestataires traitant des données pour notre compte"
          headers={["Prestataire", "Rôle", "Pays d'établissement"]}
          rows={SUBPROCESSORS.map((p) => [p.name, p.role, p.country])}
        />
        <LegalList
          items={[
            "les transporteurs et livreurs, qui reçoivent le nom, le téléphone et l'adresse de livraison ;",
            "le vendeur concerné, qui reçoit les informations nécessaires à la préparation et à la livraison de votre commande. Les CGU lui interdisent de les utiliser à d'autres fins, notamment pour vous démarcher.",
          ]}
        />
        <p>
          Nos prestataires agissent sur nos instructions, dans le cadre de contrats qui leur imposent
          des obligations de sécurité et de confidentialité.
        </p>
        <p>
          Nous ne vendons ni ne louons vos données personnelles. Elles ne sont communiquées à des
          tiers que dans les cas ci-dessus ou si la loi nous y oblige.
        </p>
      </LegalSection>

      <LegalSection id="conservation" title="Combien de temps les conservons-nous ?">
        <LegalTable
          caption="Durées de conservation des données"
          headers={["Données", "Durée de conservation"]}
          rows={[
            [
              "Compte client",
              "Pendant la vie du compte ; anonymisé 3 ans après la dernière connexion ou sur demande",
            ],
            ["Compte vendeur", "Pendant la vie du compte, puis 3 ans après la fermeture de la boutique"],
            ["Panier non finalisé", "90 jours après la dernière activité, ou jusqu'à votre opposition"],
            ["Preuve d'acceptation des CGU", "Pendant la vie du compte"],
            ["Commandes et factures", "10 ans à compter de la clôture de l'exercice comptable"],
            ["Demandes de retour", "3 ans après leur clôture"],
            ["Journaux techniques et erreurs", "12 mois maximum"],
            ["Panier et jetons de connexion", "Jusqu'à la suppression du panier, la déconnexion ou l'expiration du jeton"],
            [
              "Mesure d'audience",
              "Identifiant de session : le temps de la visite ; statistiques anonymes : 12 mois",
            ],
          ]}
        />
        <p>
          À l'expiration de ces durées, les données sont supprimées ou anonymisées, sauf obligation
          légale de conservation plus longue.
        </p>
      </LegalSection>

      <LegalSection id="transferts" title="Transferts hors du Bénin">
        <p>
          Plusieurs de nos prestataires sont établis hors du Bénin, dans l'Union européenne ou aux
          États-Unis (voir le tableau « Qui a accès à vos données ? »). Vos données peuvent donc être
          hébergées ou traitées dans ces pays.
        </p>
        <p>
          Conformément aux articles 391, 392 et 407 du Code du numérique, ces transferts sont soumis
          à l'autorisation de l'{APDP.name} et sont limités aux données nécessaires à
          l'exécution de votre commande et au fonctionnement du service. Nos prestataires sont tenus
          contractuellement d'assurer un niveau de protection équivalent à celui exigé au Bénin.
        </p>
      </LegalSection>

      <LegalSection id="droits" title="Vos droits">
        <p>
          Conformément à la réglementation applicable en matière de protection des données
          personnelles au {COMPANY.country}, vous disposez des droits suivants :
        </p>
        <LegalList
          items={[
            "droit d'accès : obtenir une copie des données que nous détenons sur vous ;",
            "droit de rectification : corriger des informations inexactes ou incomplètes ;",
            "droit à l'effacement : demander la suppression de vos données, sous réserve de nos obligations légales ;",
            "droit d'opposition : vous opposer à certains traitements, et gratuitement, sans justification, aux relances commerciales — case dédiée à l'inscription ou lien « Se désinscrire » présent dans chaque e-mail de relance ;",
            "droit à la portabilité : recevoir vos données dans un format lisible par machine ;",
            "droit de retirer votre consentement à tout moment, sans remettre en cause les traitements déjà effectués.",
          ]}
        />
        <p>
          Pour exercer ces droits, écrivez à{" "}
          <a href={`mailto:${COMPANY.privacyEmail}`} className="font-semibold text-brand-dark underline-offset-2 hover:underline">
            {COMPANY.privacyEmail}
          </a>
          . Une pièce d'identité peut être demandée en cas de doute raisonnable sur votre identité.
          Nous répondons dans un délai maximal de 30 jours.
        </p>
        <p>
          Si vous estimez que vos droits ne sont pas respectés, vous pouvez introduire une
          réclamation auprès de l'{APDP.name} :{" "}
          <a
            href={APDP.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-brand-dark underline-offset-2 hover:underline"
          >
            {APDP.url.replace("https://", "")}
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection id="securite" title="Comment nous sécurisons vos données">
        <p>
          Le site est servi en HTTPS et applique une politique de sécurité stricte (HSTS,
          anti-sniffing, référent strict). Les mots de passe sont hachés, les accès à l'administration
          sont restreints et les échanges avec nos prestataires de paiement sont chiffrés.
        </p>
        <p>
          Aucun système n'est infaillible : en cas de violation de sécurité affectant vos données,
          nous la notifions sans délai à l'APDP et aux personnes concernées, en précisant sa nature,
          ses conséquences probables et les mesures prises (article 427 du Code du numérique).
        </p>
      </LegalSection>

      <LegalSection id="cookies" title="Cookies et stockage local">
        <p>
          Nous utilisons des cookies et stockages locaux strictement nécessaires au fonctionnement du
          site, ainsi qu'une mesure d'audience sans profilage publicitaire. Le détail figure dans
          notre{" "}
          <Link to="/cookies" className="font-semibold text-brand-dark underline-offset-2 hover:underline">
            politique de cookies
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection id="mineurs" title="Mineurs">
        <p>
          Le site n'est pas destiné aux personnes de moins de 18 ans. Si vous êtes mineur, vous devez
          obtenir l'autorisation d'un parent ou tuteur avant de créer un compte ou de passer
          commande. Si nous apprenons qu'un compte a été créé par un mineur sans autorisation, nous
          le supprimerons.
        </p>
      </LegalSection>

      <LegalSection id="modifications" title="Modifications de cette politique">
        <p>
          Cette politique peut être mise à jour pour tenir compte de l'évolution du service ou de la
          réglementation. La date de dernière mise à jour est affichée en haut de la page. En cas de
          changement important, nous vous en informerons par e-mail ou via le site.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="Nous contacter">
        <p>
          Pour toute question ou réclamation relative à vos données personnelles :{" "}
          <a href={`mailto:${COMPANY.privacyEmail}`} className="font-semibold text-brand-dark underline-offset-2 hover:underline">
            {COMPANY.privacyEmail}
          </a>
          . Vous pouvez aussi consulter nos{" "}
          <Link to="/conditions-generales" className="font-semibold text-brand-dark underline-offset-2 hover:underline">
            conditions générales d'utilisation
          </Link>
          .
        </p>
      </LegalSection>
    </LegalLayout>
  );
}

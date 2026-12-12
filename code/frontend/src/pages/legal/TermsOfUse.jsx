import { Link } from "react-router";
import { COMPANY } from "../../constants/legal.js";
import LegalLayout, {
  CompanyDetails,
  LegalList,
  LegalSection,
} from "./LegalLayout.jsx";

const SECTIONS = [
  { id: "objet", title: "Objet et champ d'application" },
  { id: "acceptation", title: "Acceptation des CGU" },
  { id: "acces", title: "Accès au site" },
  { id: "compte", title: "Compte utilisateur" },
  { id: "vendeurs", title: "Espace vendeur" },
  { id: "commandes", title: "Commandes et prix" },
  { id: "paiement", title: "Paiement" },
  { id: "livraison", title: "Livraison" },
  { id: "retours", title: "Retours et remboursements" },
  { id: "avis", title: "Avis et contenus publiés" },
  { id: "propriete", title: "Propriété intellectuelle" },
  { id: "responsabilite", title: "Responsabilité" },
  { id: "donnees", title: "Données personnelles et cookies" },
  { id: "suspension", title: "Suspension et résiliation" },
  { id: "modification", title: "Modification des CGU" },
  { id: "droit", title: "Droit applicable et litiges" },
  { id: "contact", title: "Nous contacter" },
];

export default function TermsOfUse() {
  return (
    <LegalLayout
      title="Conditions générales d'utilisation"
      description="Les règles d'utilisation du site ANIFOWOCHE, de l'espace client et de l'espace vendeur, ainsi que les conditions de commande, de paiement, de livraison et de retour."
      path="/conditions-generales"
      sections={SECTIONS}
      summary="Les présentes conditions encadrent l'utilisation de la plateforme ANIFOWOCHE par les clients et les vendeurs. En utilisant le site, vous acceptez ces règles."
    >
      <LegalSection id="objet" title="Objet et champ d'application">
        <p>
          {COMPANY.brand} exploite une place de marché en ligne permettant de découvrir et d'acheter
          des produits proposés par des vendeurs établis au {COMPANY.country}, ainsi qu'un espace
          permettant à ces vendeurs de gérer leur boutique et leurs commandes.
        </p>
        <p>
          Les présentes conditions générales d'utilisation (« CGU ») définissent les règles
          applicables à l'accès et à l'utilisation du site, quel que soit le terminal utilisé
          (ordinateur, tablette, téléphone).
        </p>
        <CompanyDetails />
      </LegalSection>

      <LegalSection id="acceptation" title="Acceptation des CGU">
        <p>
          La consultation du site vaut acceptation des présentes CGU. Lors de la création d'un
          compte client ou vendeur, vous cochez une case confirmant avoir lu et accepté ces
          conditions ainsi que la politique de confidentialité ; nous conservons la date et la
          version acceptées. Si vous ne les acceptez pas, vous devez cesser d'utiliser le site.
        </p>
      </LegalSection>

      <LegalSection id="acces" title="Accès au site">
        <p>
          Le site est accessible gratuitement, sous réserve d'une connexion internet à votre charge.
          Nous nous efforçons d'assurer sa disponibilité, sans garantie d'absence d'interruption :
          des opérations de maintenance, des mises à jour ou des incidents techniques peuvent le
          rendre temporairement indisponible.
        </p>
        <p>
          Nous pouvons modifier, suspendre ou retirer tout ou partie des fonctionnalités, notamment
          pour des raisons de sécurité ou d'évolution du service.
        </p>
      </LegalSection>

      <LegalSection id="compte" title="Compte utilisateur">
        <LegalList
          items={[
            "Vous devez fournir des informations exactes, complètes et à jour lors de la création de votre compte.",
            "Vos identifiants sont personnels et confidentiels. Vous êtes responsable de l'usage fait depuis votre compte et devez nous signaler sans délai toute utilisation non autorisée.",
            "Un compte est destiné à une personne physique ou morale déterminée. La création de comptes multiples dans le but de contourner une limitation, une suspension ou une promotion est interdite.",
            "Vous pouvez demander la suppression de votre compte à tout moment ; certaines données sont conservées pour respecter nos obligations légales (voir la politique de confidentialité).",
          ]}
        />
      </LegalSection>

      <LegalSection id="vendeurs" title="Espace vendeur">
        <p>
          Toute personne souhaitant vendre sur la plateforme doit créer un compte vendeur et fournir
          les informations d'identification demandées. Le vendeur garantit :
        </p>
        <LegalList
          items={[
            "qu'il est juridiquement autorisé à commercialiser les produits proposés ;",
            "que ses fiches produits, prix, stocks et délais sont exacts et régulièrement mis à jour ;",
            "que les produits sont conformes, licites, sûrs et ne portent pas atteinte aux droits de tiers ;",
            "qu'il respecte la réglementation fiscale, sanitaire et commerciale applicable au Bénin.",
          ]}
        />
        <p>
          Le vendeur reçoit les données des clients (nom, téléphone, adresse de livraison) dans le
          seul but de préparer, livrer et assurer le suivi de leurs commandes. Conformément au Livre
          V du Code du numérique, il s'engage à :
        </p>
        <LegalList
          items={[
            "ne pas utiliser ces données à d'autres fins, notamment pour de la prospection commerciale par SMS, WhatsApp, e-mail ou appel, sans le consentement préalable du client ;",
            "ne pas les communiquer, céder ou revendre à des tiers, hors transporteurs chargés de la livraison ;",
            "les garder confidentielles, les protéger contre tout accès non autorisé et les supprimer une fois la commande et son service après-vente terminés ;",
            "signaler sans délai à " + COMPANY.brand + " toute perte, fuite ou accès non autorisé à ces données.",
          ]}
        />
        <p>
          Tout manquement peut entraîner la suspension de la boutique, sans préjudice des sanctions
          prévues par la loi.
        </p>
        <p>
          Les offres et limites de chaque formule (nombre de produits actifs, volume de commandes,
          fonctionnalités) sont décrites sur la page Tarifs de l'espace vendeur. Une boutique peut
          être masquée temporairement lorsque le quota de sa formule est atteint.
        </p>
        <p>
          {COMPANY.brand} agit comme intermédiaire technique entre le vendeur et le client. La vente
          est conclue entre le vendeur et le client ; le vendeur demeure responsable de l'exécution
          de la commande, de la conformité des produits et du service après-vente.
        </p>
      </LegalSection>

      <LegalSection id="commandes" title="Commandes et prix">
        <p>
          Les conditions détaillées applicables aux achats figurent dans nos{" "}
          <Link to="/conditions-generales-de-vente" className="font-semibold text-brand-dark underline-offset-2 hover:underline">
            conditions générales de vente
          </Link>
          , qui prévalent sur les présentes CGU pour tout ce qui concerne la vente.
        </p>
        <p>
          Les prix sont affichés en francs CFA (XOF), toutes taxes comprises, hors frais de
          livraison indiqués avant la validation de la commande. Le récapitulatif présenté avant
          paiement fait foi.
        </p>
        <LegalList
          items={[
            "La commande est validée lorsque le paiement est confirmé (paiement en ligne) ou lorsque le vendeur en accuse réception (paiement à la livraison).",
            "Une commande peut être refusée ou annulée en cas d'indisponibilité, d'erreur manifeste de prix, de suspicion de fraude ou d'adresse de livraison incomplète. Vous êtes alors informé et remboursé le cas échéant.",
            "Les photographies illustrent les produits ; de légères variations de teinte ou de finition peuvent exister, notamment pour les articles artisanaux.",
          ]}
        />
      </LegalSection>

      <LegalSection id="paiement" title="Paiement">
        <p>
          Selon le vendeur et le montant, le paiement s'effectue en ligne par Mobile Money (MTN, Moov)
          ou carte bancaire via notre prestataire FedaPay, ou à la livraison. Les transactions en
          ligne sont sécurisées par FedaPay ; {COMPANY.brand} ne stocke pas vos coordonnées
          bancaires.
        </p>
        <p>
          En cas d'échec de paiement, la commande n'est pas enregistrée. En cas de double débit,
          contactez-nous : après vérification, le montant est remboursé.
        </p>
      </LegalSection>

      <LegalSection id="livraison" title="Livraison">
        <p>
          Les zones desservies, les frais et les délais sont indiqués lors de la commande, en
          fonction de votre adresse. À Cotonou, la livraison intervient généralement sous 24 à 48
          heures ouvrées ; en dehors de Cotonou, le délai est précisé au moment de la commande.
        </p>
        <p>
          Vous êtes responsable de l'exactitude de vos coordonnées. En cas d'absence ou d'adresse
          erronée, un nouveau passage peut être facturé ou la commande annulée.
        </p>
      </LegalSection>

      <LegalSection id="retours" title="Retours et remboursements">
        <p>
          Une demande de retour peut être effectuée depuis votre espace client, dans les 7 jours
          suivant la livraison, si le produit reçu ne correspond pas à la commande, est défectueux ou
          endommagé.
        </p>
        <LegalList
          items={[
            "Le produit doit être signalé avec un motif et, si possible, des photos.",
            "La demande est examinée par l'équipe ANIFOWOCHE, qui peut demander des informations complémentaires.",
            "Si le retour est approuvé, le remboursement est effectué sur le moyen de paiement utilisé, ou par tout autre moyen convenu.",
            "Les produits personnalisés, périssables ou descellés pour des raisons d'hygiène peuvent être exclus du retour, conformément à la réglementation applicable.",
          ]}
        />
      </LegalSection>

      <LegalSection id="avis" title="Avis et contenus publiés">
        <p>
          Vous pouvez publier des avis et des contenus (photos, descriptions). Vous garantissez en
          détenir les droits et vous interdisez de publier des propos illicites, diffamatoires,
          trompeurs ou portant atteinte à la vie privée d'autrui. Nous pouvons modérer, masquer ou
          supprimer tout contenu non conforme, sans préavis.
        </p>
      </LegalSection>

      <LegalSection id="propriete" title="Propriété intellectuelle">
        <p>
          La marque {COMPANY.brand}, le logo, l'interface, les textes et les éléments graphiques du
          site sont protégés. Toute reproduction, représentation ou exploitation non autorisée est
          interdite.
        </p>
        <p>
          Le vendeur reste titulaire des droits sur ses photographies et descriptions de produits.
          Il concède à {COMPANY.brand} une licence gratuite pour les afficher sur le site et les
          supports de communication de la plateforme, pendant la durée de mise en ligne de son
          catalogue.
        </p>
      </LegalSection>

      <LegalSection id="responsabilite" title="Responsabilité">
        <p>
          {COMPANY.brand} met en œuvre les moyens raisonnables pour assurer la disponibilité et la
          sécurité du site, sans pouvoir garantir un fonctionnement ininterrompu ni l'absence
          d'erreurs. Sa responsabilité ne saurait être engagée en cas de :
        </p>
        <LegalList
          items={[
            "indisponibilité imputable à un prestataire, à un opérateur télécom ou à internet ;",
            "manquement d'un vendeur à ses obligations (produit non conforme, retard d'expédition) ;",
            "utilisation du site contraire aux présentes CGU ou à la loi ;",
            "dommage indirect, perte de données ou perte de chiffre d'affaires.",
          ]}
        />
        <p>
          Les limitations ci-dessus ne s'appliquent pas en cas de faute lourde ou intentionnelle, ni
          lorsque la loi interdit de limiter la responsabilité.
        </p>
      </LegalSection>

      <LegalSection id="donnees" title="Données personnelles et cookies">
        <p>
          Le traitement de vos données personnelles est décrit dans notre{" "}
          <Link to="/confidentialite" className="font-semibold text-brand-dark underline-offset-2 hover:underline">
            politique de confidentialité
          </Link>
          . L'usage des cookies et stockages locaux est détaillé dans notre{" "}
          <Link to="/cookies" className="font-semibold text-brand-dark underline-offset-2 hover:underline">
            politique de cookies
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection id="suspension" title="Suspension et résiliation">
        <p>
          Nous pouvons suspendre ou résilier un compte, sans préavis, en cas de violation des
          présentes CGU, de fraude, de comportement portant atteinte à la plateforme ou aux autres
          utilisateurs, ou sur demande d'une autorité compétente. Vous pouvez contester cette décision
          en nous écrivant.
        </p>
        <p>
          La suppression du compte n'affecte pas les commandes en cours, les obligations comptables
          ni les droits acquis par des tiers.
        </p>
      </LegalSection>

      <LegalSection id="modification" title="Modification des CGU">
        <p>
          Les CGU peuvent être modifiées à tout moment. La version applicable est celle en vigueur au
          moment de votre utilisation du site, dont la date de mise à jour figure en haut de la page.
          En cas de modification substantielle, nous vous en informerons par e-mail ou via le site.
        </p>
      </LegalSection>

      <LegalSection id="droit" title="Droit applicable et litiges">
        <p>
          Les présentes CGU sont soumises au droit béninois. En cas de litige, nous vous invitons à
          nous contacter en premier lieu afin de rechercher une solution amiable. À défaut d'accord,
          le litige sera porté devant les {COMPANY.jurisdiction}.
        </p>
        <p>
          Consommateur, vous conservez la possibilité de saisir les instances de protection des
          consommateurs compétentes.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="Nous contacter">
        <p>
          Pour toute question relative aux présentes CGU :{" "}
          <a href={`mailto:${COMPANY.email}`} className="font-semibold text-brand-dark underline-offset-2 hover:underline">
            {COMPANY.email}
          </a>
          {COMPANY.phone && !COMPANY.phone.includes("[") ? ` — ${COMPANY.phone}` : ""}.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}

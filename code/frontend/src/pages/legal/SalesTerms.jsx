import { Link } from "react-router";
import { COMPANY } from "../../constants/legal.js";
import LegalLayout, {
  CompanyDetails,
  LegalList,
  LegalSection,
} from "./LegalLayout.jsx";

const linkClass = "font-semibold text-brand-dark underline-offset-2 hover:underline";

const SECTIONS = [
  { id: "objet", title: "Objet et champ d'application" },
  { id: "parties", title: "Vendeurs et rôle de la plateforme" },
  { id: "produits", title: "Produits" },
  { id: "prix", title: "Prix" },
  { id: "commande", title: "Processus de commande" },
  { id: "paiement", title: "Paiement" },
  { id: "livraison", title: "Livraison et retrait" },
  { id: "reception", title: "Réception et réserves" },
  { id: "retours", title: "Retours et remboursements" },
  { id: "garanties", title: "Garanties" },
  { id: "annulation", title: "Annulation de commande" },
  { id: "responsabilite", title: "Responsabilité" },
  { id: "force-majeure", title: "Force majeure" },
  { id: "donnees", title: "Données personnelles" },
  { id: "modification", title: "Modification des CGV" },
  { id: "droit", title: "Droit applicable et litiges" },
  { id: "contact", title: "Service client" },
];

export default function SalesTerms() {
  return (
    <LegalLayout
      title="Conditions générales de vente"
      description="Les conditions applicables aux achats effectués sur ANIFOWOCHE : prix, commande, paiement, livraison, retours, garanties et litiges."
      path="/conditions-generales-de-vente"
      sections={SECTIONS}
      summary="Les présentes conditions encadrent toute vente conclue sur la plateforme ANIFOWOCHE entre un vendeur et un client. Toute commande implique leur acceptation sans réserve."
    >
      <LegalSection id="objet" title="Objet et champ d'application">
        <p>
          Les présentes conditions générales de vente (« CGV ») régissent les ventes de produits
          réalisées sur le site {COMPANY.siteUrl.replace("https://", "")} entre les vendeurs
          présents sur la plateforme et toute personne effectuant un achat (le « client »).
        </p>
        <p>
          Elles complètent les{" "}
          <Link to="/conditions-generales" className={linkClass}>
            conditions générales d'utilisation
          </Link>{" "}
          du site. En cas de contradiction sur un point relatif à la vente, les présentes CGV
          prévalent. Les CGV applicables sont celles en vigueur à la date de la commande.
        </p>
        <CompanyDetails />
      </LegalSection>

      <LegalSection id="parties" title="Vendeurs et rôle de la plateforme">
        <p>
          {COMPANY.brand} est une place de marché. Les produits sont proposés soit par la boutique
          officielle {COMPANY.brand}, soit par des vendeurs indépendants établis au{" "}
          {COMPANY.country}. Le nom du vendeur est indiqué sur chaque fiche produit et dans le
          récapitulatif de commande.
        </p>
        <LegalList
          items={[
            "Le contrat de vente est conclu directement entre le client et le vendeur du produit.",
            `Lorsque le produit est vendu par la boutique officielle, ${COMPANY.brand} est le vendeur.`,
            `Pour les autres produits, ${COMPANY.brand} agit en tant qu'intermédiaire technique : il héberge l'offre, transmet la commande, encaisse le paiement pour le compte du vendeur et accompagne le traitement des réclamations.`,
            "Une commande contenant des produits de plusieurs vendeurs donne lieu à autant de ventes distinctes, chacune exécutée par le vendeur concerné.",
          ]}
        />
      </LegalSection>

      <LegalSection id="produits" title="Produits">
        <p>
          Les caractéristiques essentielles des produits (description, dimensions, matière,
          composition, variantes) sont présentées sur chaque fiche produit, sous la responsabilité
          du vendeur. Les photographies sont aussi fidèles que possible ; de légères différences de
          teinte ou de finition peuvent exister, notamment pour les articles artisanaux ou faits
          main.
        </p>
        <p>
          Les offres sont valables dans la limite des stocks disponibles. En cas d'indisponibilité
          après la commande, le client en est informé et remboursé des sommes versées pour le
          produit concerné.
        </p>
      </LegalSection>

      <LegalSection id="prix" title="Prix">
        <LegalList
          items={[
            "Les prix sont indiqués en francs CFA (XOF), toutes taxes comprises.",
            "Les frais de livraison, qui dépendent de la zone et du mode de livraison choisis, sont affichés avant la validation de la commande et s'ajoutent au prix des produits.",
            "Les réductions (codes promo, promotions) sont appliquées selon leurs conditions propres, affichées au moment de leur utilisation. Elles ne sont ni cumulables ni convertibles en espèces, sauf mention contraire.",
            "Les vendeurs peuvent modifier leurs prix à tout moment ; le prix facturé est celui affiché dans le récapitulatif validé par le client.",
            "En cas d'erreur de prix manifeste (prix dérisoire ou sans rapport avec la valeur du produit), la commande peut être annulée et le client intégralement remboursé.",
          ]}
        />
      </LegalSection>

      <LegalSection id="commande" title="Processus de commande">
        <p>Pour passer commande, le client :</p>
        <LegalList
          items={[
            "ajoute les produits souhaités à son panier ;",
            "se connecte à son compte client ou en crée un ;",
            "renseigne ou sélectionne son adresse et choisit le mode de livraison ou de retrait ;",
            "choisit son moyen de paiement et vérifie le récapitulatif (produits, quantités, frais, total) ;",
            "confirme la commande, ce qui vaut acceptation des présentes CGV et engagement de payer le prix.",
          ]}
        />
        <p>
          La commande est définitive dès la confirmation du paiement en ligne ou, pour un paiement à
          la livraison, dès sa prise en compte par le vendeur. Une confirmation est envoyée par
          e-mail et la commande reste consultable dans l'espace{" "}
          <span className="font-semibold">Mon compte &gt; Mes commandes</span>.
        </p>
        <p>
          Le vendeur ou {COMPANY.brand} peut refuser ou annuler une commande en cas de litige de
          paiement antérieur, de suspicion de fraude, d'adresse incomplète ou d'indisponibilité du
          produit. Le client en est informé et, le cas échéant, remboursé.
        </p>
      </LegalSection>

      <LegalSection id="paiement" title="Paiement">
        <p>Les moyens de paiement proposés dépendent du vendeur et du montant de la commande :</p>
        <LegalList
          items={[
            "paiement en ligne par Mobile Money (MTN, Moov) ou carte bancaire, via notre prestataire sécurisé FedaPay ;",
            "paiement à la livraison, lorsque cette option est proposée.",
          ]}
        />
        <p>
          Le paiement en ligne est exigible immédiatement à la commande. {COMPANY.brand} ne collecte
          ni ne conserve les coordonnées bancaires ou les codes Mobile Money du client, qui sont
          traités exclusivement par FedaPay.
        </p>
        <p>
          En cas d'échec ou de refus de paiement, la commande n'est pas validée. En cas de double
          débit, le client est invité à contacter le service client : le montant indûment prélevé
          est remboursé après vérification.
        </p>
      </LegalSection>

      <LegalSection id="livraison" title="Livraison et retrait">
        <p>
          Les zones desservies, les frais et les délais indicatifs sont affichés au moment de la
          commande en fonction de l'adresse du client. À titre indicatif, la livraison intervient
          généralement sous 24 à 48 heures ouvrées à Cotonou ; pour les autres localités, le délai
          est précisé lors de la commande.
        </p>
        <LegalList
          items={[
            "Le client peut, lorsque le vendeur le propose, choisir un créneau de livraison ou un retrait sur place.",
            "Le client est responsable de l'exactitude de l'adresse et du numéro de téléphone communiqués. En cas d'absence ou d'adresse erronée, une nouvelle présentation peut être facturée ou la commande annulée.",
            "En cas de retard important, le client peut contacter le service client ; si la commande n'est pas livrée dans un délai raisonnable après relance, il peut en demander l'annulation et le remboursement.",
            "Le suivi de la commande est disponible dans l'espace client.",
          ]}
        />
        <p>
          Les risques de perte ou d'endommagement des produits sont transférés au client au moment
          de la remise effective des produits.
        </p>
      </LegalSection>

      <LegalSection id="reception" title="Réception et réserves">
        <p>
          Le client est invité à vérifier l'état du colis et la conformité des produits lors de la
          remise. En cas de colis endommagé, de produit manquant ou non conforme, il formule ses
          réserves auprès du livreur si possible, puis les signale via son espace client ou au
          service client, avec photos à l'appui, dans les 48 heures suivant la réception.
        </p>
      </LegalSection>

      <LegalSection id="retours" title="Retours et remboursements">
        <p>
          Le client peut demander un retour depuis la page de sa commande, dans un délai de 7 jours
          suivant la livraison, notamment lorsque le produit reçu :
        </p>
        <LegalList
          items={[
            "ne correspond pas à la commande (article, taille, couleur ou quantité erronés) ;",
            "est défectueux, endommagé ou incomplet ;",
            "ne correspond pas à la description de la fiche produit.",
          ]}
        />
        <p>Conditions et déroulement :</p>
        <LegalList
          items={[
            "La demande précise le motif et, si possible, comporte des photos.",
            "Le produit doit être retourné dans son état d'origine, complet, avec ses accessoires et son emballage.",
            `La demande est examinée par le vendeur et ${COMPANY.brand}, qui peuvent solliciter des informations complémentaires.`,
            "Si le retour est accepté pour un motif imputable au vendeur (erreur, défaut, non-conformité), les frais de retour sont à sa charge et le client est remboursé du prix du produit et, le cas échéant, des frais de livraison.",
            "Le remboursement est effectué sur le moyen de paiement utilisé ou par tout autre moyen convenu, dans un délai de 14 jours suivant l'acceptation du retour ou la réception du produit retourné.",
          ]}
        />
        <p>Sauf défaut ou non-conformité, ne peuvent pas être retournés :</p>
        <LegalList
          items={[
            "les produits confectionnés sur mesure ou personnalisés à la demande du client ;",
            "les produits périssables ;",
            "les produits descellés après livraison qui ne peuvent être renvoyés pour des raisons d'hygiène (cosmétiques, sous-vêtements, etc.) ;",
            "les produits utilisés, lavés, abîmés par le client ou retournés incomplets.",
          ]}
        />
      </LegalSection>

      <LegalSection id="garanties" title="Garanties">
        <p>
          Les produits bénéficient des garanties légales prévues par la réglementation applicable
          au {COMPANY.country}, en particulier la garantie de conformité et la garantie contre les
          vices cachés, dues par le vendeur. Certains produits peuvent en outre bénéficier d'une
          garantie commerciale du vendeur ou du fabricant, dont les conditions sont alors indiquées
          sur la fiche produit.
        </p>
      </LegalSection>

      <LegalSection id="annulation" title="Annulation de commande">
        <p>
          Le client peut demander l'annulation d'une commande tant qu'elle n'a pas été expédiée ou
          préparée pour le retrait, en contactant le service client. Les sommes déjà versées sont
          alors intégralement remboursées. Une fois la commande expédiée, la procédure de retour
          s'applique.
        </p>
      </LegalSection>

      <LegalSection id="responsabilite" title="Responsabilité">
        <p>
          Le vendeur est responsable de la conformité des produits, de la bonne exécution de la
          commande et du service après-vente. Lorsque le vendeur est un tiers, {COMPANY.brand}{" "}
          s'engage à faciliter la résolution des réclamations mais ne saurait être tenu responsable
          des manquements propres au vendeur.
        </p>
        <p>
          Ni le vendeur ni {COMPANY.brand} ne sauraient être tenus responsables de l'inexécution de
          la commande imputable au client (informations erronées, absence répétée) ou à un cas de
          force majeure. Ces limitations ne s'appliquent pas en cas de faute lourde ou
          intentionnelle, ni lorsque la loi l'interdit.
        </p>
      </LegalSection>

      <LegalSection id="force-majeure" title="Force majeure">
        <p>
          L'exécution des obligations est suspendue en cas d'événement de force majeure au sens de
          la jurisprudence (catastrophe naturelle, grève, troubles, interruption générale des
          réseaux de télécommunication, décision administrative, etc.). La partie concernée en
          informe l'autre dans les meilleurs délais. Si l'empêchement dure plus de 30 jours, la
          commande peut être annulée et les sommes versées remboursées.
        </p>
      </LegalSection>

      <LegalSection id="donnees" title="Données personnelles">
        <p>
          Les données collectées lors de la commande sont nécessaires à son traitement, à la
          livraison et au service client. Elles sont transmises au vendeur concerné et aux
          prestataires strictement nécessaires (paiement, livraison). Leur traitement et vos droits
          sont décrits dans notre{" "}
          <Link to="/confidentialite" className={linkClass}>
            politique de confidentialité
          </Link>
          {" "}et notre{" "}
          <Link to="/cookies" className={linkClass}>
            politique de cookies
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection id="modification" title="Modification des CGV">
        <p>
          {COMPANY.brand} peut modifier les présentes CGV à tout moment. Les CGV applicables à une
          commande sont celles en vigueur à la date de sa validation ; la date de dernière mise à
          jour figure en haut de cette page.
        </p>
      </LegalSection>

      <LegalSection id="droit" title="Droit applicable et litiges">
        <p>
          Les présentes CGV sont soumises au droit béninois. En cas de réclamation, le client
          contacte d'abord le service client afin de rechercher une solution amiable ; une réponse
          lui est apportée dans les meilleurs délais.
        </p>
        <p>
          À défaut d'accord amiable, le litige sera porté devant les {COMPANY.jurisdiction}. Le
          client consommateur conserve la faculté de saisir les associations et instances de
          protection des consommateurs compétentes.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="Service client">
        <p>
          Pour toute question relative à une commande, une livraison ou un retour :{" "}
          <a href={`mailto:${COMPANY.email}`} className={linkClass}>
            {COMPANY.email}
          </a>
          {COMPANY.phone && !COMPANY.phone.includes("[") ? ` — ${COMPANY.phone}` : ""}. Pensez à
          indiquer votre numéro de commande.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}

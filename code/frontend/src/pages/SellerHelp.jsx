import { Link } from "react-router";
import Seo from "../components/Seo.jsx";
import { ArrowRightIcon, ImageIcon, MessageCircleIcon, PackageIcon, StoreIcon } from "../components/icons.jsx";
import { CtaBanner, FaqList, PageHero, Section } from "../components/seller-site/ui.jsx";

const GUIDES = [
  {
    icon: StoreIcon,
    title: "Bien présenter sa boutique",
    tips: [
      "Choisissez un nom court et facile à retenir.",
      "Ajoutez une image de boutique claire (logo ou devanture).",
      "Décrivez en une phrase ce que vous vendez et où vous livrez.",
    ],
  },
  {
    icon: ImageIcon,
    title: "Des photos qui font vendre",
    tips: [
      "Photographiez à la lumière du jour, sur un fond uni.",
      "Montrez le produit sous plusieurs angles.",
      "Évitez les photos floues ou recadrées depuis internet.",
    ],
  },
  {
    icon: PackageIcon,
    title: "Rédiger une fiche produit",
    tips: [
      "Indiquez taille, matière, couleur et quantité disponible.",
      "Affichez un prix clair, en francs CFA.",
      "Masquez les produits en rupture pour éviter les déceptions.",
    ],
  },
  {
    icon: MessageCircleIcon,
    title: "Vendre avec WhatsApp",
    tips: [
      "Mettez le lien de votre boutique dans votre statut et votre bio.",
      "Confirmez chaque commande rapidement avec les messages prêts à l'emploi.",
      "Relancez les clients qui n'ont pas encore payé.",
    ],
  },
];

const FAQ = [
  {
    q: "Je n'ai pas de site web, puis-je vendre ?",
    a: "Oui, c'est le principe. Votre boutique ANIF Seller est votre vitrine en ligne : vous partagez simplement son lien.",
  },
  {
    q: "Mes clients doivent-ils créer un compte ?",
    a: "Vos clients consultent votre boutique et passent commande depuis leur téléphone. Vous suivez ensuite chaque commande dans votre espace vendeur.",
  },
  {
    q: "Mes clients peuvent-ils payer en ligne ?",
    a: "Le paiement en ligne (Mobile Money et carte bancaire) sera disponible avec l'offre Business. En attendant, le paiement se fait à la livraison ou selon votre arrangement avec le client.",
  },
  {
    q: "Puis-je tout gérer depuis mon téléphone ?",
    a: "Oui. L'espace vendeur fonctionne sur mobile et peut être installé comme une application sur votre écran d'accueil.",
  },
  {
    q: "Combien de produits puis-je ajouter ?",
    a: "50 produits actifs avec le plan Gratuit, 100 avec Starter, et un nombre illimité avec Pro et Business.",
  },
  {
    q: "Mes données sont-elles protégées ?",
    a: "Oui. Seules les informations que vous rendez publiques (nom de boutique, produits) sont visibles par vos clients.",
  },
];

export default function SellerHelp() {
  return (
    <div>
      <Seo
        title="Aide et ressources — ANIF Seller"
        description="Guides vendeur et réponses aux questions fréquentes pour réussir sur ANIF Seller."
        path="/aide"
      />
      <PageHero
        eyebrow="Aide et ressources"
        title="Tout pour bien démarrer"
        subtitle="Des conseils pratiques et les réponses aux questions les plus fréquentes des vendeurs."
      />

      <Section id="guides" title="Guides vendeur" subtitle="Les bonnes pratiques pour vendre plus.">
        <div className="grid gap-6 md:grid-cols-2">
          {GUIDES.map((g) => {
            const Icon = g.icon;
            return (
              <article key={g.title} className="rounded-xl border border-black/10 bg-white p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-light text-brand-dark">
                    <Icon size={20} />
                  </div>
                  <h3 className="font-bold text-ink">{g.title}</h3>
                </div>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted marker:text-brand">
                  {g.tips.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </Section>

      <Section id="faq" muted title="Questions fréquentes">
        <div className="mx-auto max-w-3xl">
          <FaqList items={FAQ} />
          <p className="mt-8 text-center text-sm text-muted">
            Une question sur les offres ?{" "}
            <Link to="/tarifs" className="inline-flex items-center gap-1 font-bold text-brand-dark hover:underline">
              Consultez la page Tarifs
              <ArrowRightIcon size={13} />
            </Link>
          </p>
        </div>
      </Section>

      <CtaBanner />
    </div>
  );
}

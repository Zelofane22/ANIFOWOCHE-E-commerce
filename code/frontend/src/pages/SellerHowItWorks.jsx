import Seo from "../components/Seo.jsx";
import { CheckIcon, PhoneIcon, ImageIcon, MessageCircleIcon } from "../components/icons.jsx";
import { CtaBanner, FeatureCard, PageHero, PrimaryButton, Section } from "../components/seller-site/ui.jsx";

const STEPS = [
  {
    title: "Inscrivez-vous",
    desc: "Créez votre compte vendeur avec votre nom, votre ville et votre numéro WhatsApp. C'est gratuit.",
    points: ["Aucune carte bancaire", "Moins de 2 minutes"],
  },
  {
    title: "Créez votre boutique",
    desc: "Choisissez le nom et l'adresse de votre boutique, ajoutez une image et une description.",
    points: ["Lien public partageable", "Vitrine adaptée au mobile"],
  },
  {
    title: "Ajoutez vos produits",
    desc: "Une photo, un prix, une description et une catégorie : votre produit est en ligne.",
    points: ["Gestion du stock", "Masquer un produit en un clic"],
  },
  {
    title: "Partagez et recevez des commandes",
    desc: "Diffusez votre lien sur WhatsApp et les réseaux sociaux. Chaque commande arrive dans votre tableau de bord.",
    points: ["Notifications de commande", "Messages WhatsApp prêts à envoyer"],
  },
  {
    title: "Suivez et développez",
    desc: "Suivez vos ventes, analysez vos chiffres et passez à l'offre supérieure quand vous êtes prêt.",
    points: ["Statistiques de vente", "Accès progressif à la marketplace"],
  },
];

const REQUIREMENTS = [
  { icon: PhoneIcon, title: "Un téléphone", desc: "Smartphone ou ordinateur avec une connexion internet." },
  { icon: MessageCircleIcon, title: "Un numéro WhatsApp", desc: "Pour que vos clients puissent vous contacter facilement." },
  { icon: ImageIcon, title: "Des photos de vos produits", desc: "Des photos nettes et bien éclairées font vendre davantage." },
];

export default function SellerHowItWorks() {
  return (
    <div>
      <Seo
        title="Comment ça marche — Vendre en ligne"
        description="De l'inscription à votre première vente : les étapes pour vendre en ligne avec votre boutique."
        path="/comment-ca-marche"
      />
      <PageHero
        eyebrow="Comment ça marche"
        title="De l'inscription à votre première vente"
        subtitle="Cinq étapes simples pour ouvrir votre boutique en ligne et recevoir vos premières commandes."
      >
        <PrimaryButton to="/register">Créer ma boutique</PrimaryButton>
      </PageHero>

      <Section title="Votre parcours vendeur">
        <ol className="mx-auto max-w-4xl space-y-6">
          {STEPS.map((step, i) => (
            <li key={step.title} className="grid gap-4 rounded-xl border border-black/10 bg-white p-6 sm:grid-cols-[auto_1fr]">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-lg font-bold text-white">
                {i + 1}
              </div>
              <div>
                <h3 className="text-lg font-bold text-ink">{step.title}</h3>
                <p className="mt-1.5 leading-7 text-muted">{step.desc}</p>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  {step.points.map((p) => (
                    <li key={p} className="flex items-center gap-1.5 text-sm font-medium text-ink">
                      <CheckIcon size={15} className="text-brand-dark" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section muted title="Ce dont vous avez besoin" subtitle="Rien de compliqué pour commencer.">
        <div className="grid gap-6 md:grid-cols-3">
          {REQUIREMENTS.map((r) => (
            <FeatureCard key={r.title} {...r} />
          ))}
        </div>
      </Section>

      <Section
        title="Vous voulez vendre sur la marketplace ?"
        subtitle="Avec l'offre Business (bientôt disponible), ANIFOWOCHE prend en charge le paiement en ligne et la livraison. Une vérification de votre identité est demandée pour protéger vendeurs et acheteurs."
      >
        <div className="text-center">
          <PrimaryButton to="/business">Découvrir Business</PrimaryButton>
        </div>
      </Section>

      <CtaBanner />
    </div>
  );
}

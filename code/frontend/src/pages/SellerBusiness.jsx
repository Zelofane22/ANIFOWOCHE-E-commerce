import Seo from "../components/Seo.jsx";
import { CheckIcon, CreditCardIcon, FileTextIcon, GlobeIcon, LockIcon, ShoppingBagIcon, TruckIcon } from "../components/icons.jsx";
import { CtaBanner, FeatureCard, GhostButton, PageHero, PrimaryButton, Section } from "../components/seller-site/ui.jsx";
import {
  BUSINESS_TRANSACTION_FEES,
  BUSINESS_TRANSACTION_FEES_NOTE,
  SELLER_PLANS,
  formatXof,
} from "../constants/sellerPlans.js";

const BUSINESS = SELLER_PLANS.find((p) => p.code === "BUSINESS");

const SERVICES = [
  {
    icon: CreditCardIcon,
    title: "Paiement en ligne",
    desc: "Vos clients paient par Mobile Money ou carte bancaire.",
  },
  {
    icon: TruckIcon,
    title: "Livraison prise en charge",
    desc: "Un livreur ANIFOWOCHE vient récupérer le produit chez vous et le livre au client.",
  },
  {
    icon: ShoppingBagIcon,
    title: "Commandes marketplace",
    desc: "Vos produits sont vendus sur anifowoche.com et les commandes sont centralisées pour vous.",
  },
  {
    icon: GlobeIcon,
    title: "Référencement SEO",
    desc: "Vos fiches produits sont optimisées pour être trouvées sur Google.",
  },
];

const VERIFICATION = [
  { icon: FileTextIcon, title: "Pièce d'identité", desc: "Fournissez vos informations d'identité et celles de votre activité." },
  { icon: LockIcon, title: "Contrat signé numériquement", desc: "Signez en ligne le contrat vendeur ANIFOWOCHE." },
  { icon: CheckIcon, title: "Validation", desc: "Après vérification, vous accédez aux services marketplace, paiement et livraison." },
];

export default function SellerBusiness() {
  return (
    <div>
      <Seo
        title="ANIFOWOCHE Business — Vendre en ligne"
        description="Vendez sur la marketplace ANIFOWOCHE : paiement Mobile Money et carte, livraison prise en charge, commandes centralisées."
        path="/business"
      />
      <PageHero
        eyebrow="Offre Business · Bientôt disponible"
        title="Développez votre activité avec ANIFOWOCHE"
        subtitle="Vendez sur la marketplace : nous gérons le paiement en ligne et la livraison, vous vous concentrez sur vos produits."
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <PrimaryButton to="/register">Créer ma boutique dès maintenant</PrimaryButton>
          <GhostButton to="/tarifs#comparatif">Comparer les offres</GhostButton>
        </div>
        <p className="mt-4 text-sm text-white/50">
          {formatXof(BUSINESS.price)}/mois · Inclut toutes les fonctionnalités Pro
        </p>
      </PageHero>

      <Section title="Les services ANIFOWOCHE" subtitle="Tout le plan Pro, plus les services de la marketplace.">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s) => (
            <FeatureCard key={s.title} {...s} />
          ))}
        </div>
      </Section>

      <Section muted title="Frais de transaction" subtitle={BUSINESS_TRANSACTION_FEES}>
        <p className="mx-auto max-w-3xl text-center text-sm leading-6 text-muted">
          {BUSINESS_TRANSACTION_FEES_NOTE}
        </p>
      </Section>

      <Section muted title="Une marketplace de confiance" subtitle={BUSINESS.note}>
        <ol className="grid gap-6 md:grid-cols-3">
          {VERIFICATION.map((v, i) => {
            const Icon = v.icon;
            return (
              <li key={v.title} className="rounded-xl border border-black/10 bg-white p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
                  <Icon size={20} className="text-brand-dark" />
                </div>
                <h3 className="mt-4 font-bold text-ink">{v.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{v.desc}</p>
              </li>
            );
          })}
        </ol>
      </Section>

      <Section title="En attendant Business">
        <div className="mx-auto max-w-3xl text-center">
          <p className="leading-7 text-muted">
            Ouvrez votre boutique dès aujourd'hui avec le plan Gratuit, Starter ou Pro. Votre catalogue et votre
            historique de ventes seront conservés quand vous passerez à Business.
          </p>
          <div className="mt-6">
            <PrimaryButton to="/tarifs">Voir les offres disponibles</PrimaryButton>
          </div>
        </div>
      </Section>

      <CtaBanner />
    </div>
  );
}

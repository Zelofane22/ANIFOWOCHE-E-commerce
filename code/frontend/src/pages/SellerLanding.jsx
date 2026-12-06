import { Link } from "react-router";
import Seo from "../components/Seo.jsx";
import {
  ArrowRightIcon,
  BarChartIcon,
  GlobeIcon,
  LayoutDashboardIcon,
  MessageCircleIcon,
  PackageIcon,
  StoreIcon,
  TrendingUpIcon,
  TruckIcon,
} from "../components/icons.jsx";
import { CtaBanner, FeatureCard, GhostButton, PrimaryButton, Section } from "../components/seller-site/ui.jsx";
import { SELLER_PLANS, formatXof } from "../constants/sellerPlans.js";

const HIGHLIGHTS = [
  { value: "0 F", label: "pour ouvrir votre boutique" },
  { value: "2 min", label: "pour créer votre vitrine" },
  { value: "100 %", label: "gérable depuis un téléphone" },
  { value: "WhatsApp", label: "intégré à chaque commande" },
];

const BENEFITS = [
  {
    icon: StoreIcon,
    title: "Votre boutique en ligne",
    desc: "Une vitrine professionnelle avec un lien à partager sur WhatsApp, Facebook, Instagram ou TikTok.",
  },
  {
    icon: LayoutDashboardIcon,
    title: "Commandes centralisées",
    desc: "Fini les commandes perdues dans les conversations. Suivez chaque commande, du paiement à la livraison.",
  },
  {
    icon: BarChartIcon,
    title: "Des chiffres pour décider",
    desc: "Chiffre d'affaires, produits les plus vendus, évolution des revenus : pilotez votre activité.",
  },
  {
    icon: GlobeIcon,
    title: "Accès à la marketplace",
    desc: "Avec les offres payantes, vos produits peuvent apparaître sur anifowoche.com, devant de nouveaux clients.",
  },
];

const JOURNEY = [
  {
    to: "/comment-ca-marche",
    icon: PackageIcon,
    title: "Comment ça marche",
    desc: "Les étapes pour passer de l'inscription à votre première vente.",
  },
  {
    to: "/fonctionnalites",
    icon: TrendingUpIcon,
    title: "Fonctionnalités",
    desc: "Catalogue, commandes, WhatsApp, statistiques, promotions, équipe.",
  },
  {
    to: "/tarifs",
    icon: BarChartIcon,
    title: "Tarifs",
    desc: "Quatre offres, de Gratuit à Business, pour chaque étape de votre croissance.",
  },
  {
    to: "/business",
    icon: TruckIcon,
    title: "ANIFOWOCHE Business",
    desc: "Paiement en ligne, livraison prise en charge et commandes marketplace.",
  },
];

const STARTER = SELLER_PLANS.find((p) => p.code === "STARTER");

function HeroMockup() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute inset-0 rounded-3xl bg-brand/20 blur-3xl" />
      <div className="relative rounded-2xl border border-white/10 bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted">Chiffre d'affaires du mois</p>
            <p className="text-2xl font-bold text-ink">248 500 F</p>
          </div>
          <span className="rounded-full bg-brand-light px-2.5 py-1 text-xs font-bold text-brand-dark">+18 %</span>
        </div>
        <div className="mt-5 flex h-24 items-end gap-2">
          {[35, 52, 40, 68, 58, 80, 92].map((h, i) => (
            <div key={i} className="flex-1 rounded-t bg-brand/70" style={{ height: `${h}%` }} />
          ))}
        </div>
        <div className="mt-5 space-y-2">
          {[
            ["Commande #1042", "En livraison"],
            ["Commande #1041", "Payée"],
            ["Commande #1040", "Livrée"],
          ].map(([order, status]) => (
            <div key={order} className="flex items-center justify-between rounded-lg bg-surface-muted px-3 py-2 text-sm">
              <span className="font-semibold text-ink">{order}</span>
              <span className="text-xs font-semibold text-brand-dark">{status}</span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-[11px] text-muted">Aperçu illustratif du tableau de bord</p>
      </div>
    </div>
  );
}

export default function SellerLanding() {
  return (
    <div>
      <Seo
        title="ANIF Seller — Vendez en ligne au Bénin et en Afrique"
        description="Créez votre boutique en ligne gratuitement, recevez vos commandes, pilotez vos ventes et accédez à la marketplace ANIFOWOCHE."
        path="/"
      />

      <section className="relative overflow-hidden bg-gradient-to-br from-charcoal via-charcoal to-coal">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand/15 via-transparent to-transparent" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 md:py-24 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Vendre sur ANIFOWOCHE</p>
            <h1 className="mt-5 text-4xl font-bold leading-tight text-white md:text-5xl lg:text-6xl">
              Développez votre commerce <span className="text-brand">en ligne</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/70 md:text-lg">
              Ouvrez votre boutique, recevez des commandes et touchez de nouveaux clients au Bénin,
              puis dans toute l'Afrique. Commencez gratuitement.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <PrimaryButton to="/register">Commencer à vendre</PrimaryButton>
              <GhostButton to="/tarifs">Voir les tarifs</GhostButton>
            </div>
            <p className="mt-4 text-sm text-white/40">Sans engagement. Aucune carte bancaire demandée.</p>
          </div>
          <div className="hidden lg:block">
            <HeroMockup />
          </div>
        </div>
      </section>

      <section className="border-b border-black/10 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 md:grid-cols-4">
          {HIGHLIGHTS.map((item) => (
            <div key={item.label} className="text-center">
              <p className="text-2xl font-bold text-ink md:text-3xl">{item.value}</p>
              <p className="mt-1 text-sm text-muted">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <Section
        title="Pourquoi vendre avec ANIF Seller ?"
        subtitle="Tout ce qu'il faut pour transformer vos ventes WhatsApp en un vrai commerce en ligne."
      >
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => (
            <FeatureCard key={b.title} {...b} />
          ))}
        </div>
      </Section>

      <Section muted title="Tout savoir avant de vous lancer" subtitle="Explorez chaque étape à votre rythme.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {JOURNEY.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group flex flex-col rounded-xl border border-black/10 bg-white p-6 transition hover:border-brand hover:shadow-md"
              >
                <Icon size={22} className="text-brand-dark" />
                <h3 className="mt-4 font-bold text-ink">{item.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-muted">{item.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-dark">
                  Découvrir
                  <ArrowRightIcon size={14} />
                </span>
              </Link>
            );
          })}
        </div>
      </Section>

      <Section title="Une offre pour chaque étape" subtitle="Démarrez gratuitement, puis évoluez quand votre activité grandit.">
        <div className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SELLER_PLANS.map((plan) => (
            <div
              key={plan.code}
              className={`rounded-xl p-5 text-center ${plan.highlight ? "border-2 border-brand" : "border border-black/10"}`}
            >
              <p className="font-bold text-ink">{plan.name}</p>
              <p className="mt-1 text-xs text-muted">{plan.tagline}</p>
              <p className="mt-3 text-2xl font-bold text-ink">
                {formatXof(plan.price)}
                <span className="text-xs font-normal text-muted"> /mois</span>
              </p>
              {plan.comingSoon && <p className="mt-1 text-xs font-semibold text-brand-dark">Bientôt disponible</p>}
            </div>
          ))}
        </div>
        <div className="mt-8 text-center">
          <p className="text-sm text-muted">
            Offre de lancement Starter : {formatXof(STARTER.promoPrice)}/mois les {STARTER.promoMonths} premiers mois.
          </p>
          <Link to="/tarifs" className="mt-4 inline-flex items-center gap-1.5 font-bold text-brand-dark hover:underline">
            Comparer toutes les offres
            <ArrowRightIcon size={15} />
          </Link>
        </div>
      </Section>

      <section className="border-t border-black/10 bg-brand-pale py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 md:grid-cols-[auto_1fr]">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-white">
            <MessageCircleIcon size={30} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-ink">Né au Bénin, pensé pour l'Afrique</h2>
            <p className="mt-2 max-w-3xl leading-7 text-muted">
              ANIFOWOCHE construit la place de marché des commerçants africains : paiement Mobile Money,
              livraison locale et outils adaptés à la vente sur WhatsApp. Rejoignez-nous dès aujourd'hui.
            </p>
          </div>
        </div>
      </section>

      <CtaBanner />
    </div>
  );
}

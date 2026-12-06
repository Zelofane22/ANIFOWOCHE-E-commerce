import Seo from "../components/Seo.jsx";
import {
  BarChartIcon,
  BellIcon,
  CheckIcon,
  DownloadIcon,
  LayoutDashboardIcon,
  MessageSquareIcon,
  PackageIcon,
  RefreshCwIcon,
  StoreIcon,
  TagIcon,
  UserIcon,
} from "../components/icons.jsx";
import { CtaBanner, PageHero, PrimaryButton, Section } from "../components/seller-site/ui.jsx";

const GROUPS = [
  {
    id: "vendre",
    title: "Vendre",
    subtitle: "Les bases d'une boutique en ligne, dès le plan Gratuit.",
    items: [
      {
        icon: StoreIcon,
        title: "Vitrine publique",
        desc: "Une boutique à votre nom, avec un lien à partager partout et un affichage parfait sur mobile.",
        plan: "Gratuit",
      },
      {
        icon: PackageIcon,
        title: "Catalogue produits",
        desc: "Photos, prix, descriptions, catégories et stock. Masquez un produit quand il n'est plus disponible.",
        plan: "Gratuit",
      },
      {
        icon: MessageSquareIcon,
        title: "WhatsApp intégré",
        desc: "Un bouton WhatsApp sur votre boutique et des messages de confirmation prêts à envoyer.",
        plan: "Gratuit",
      },
      {
        icon: BellIcon,
        title: "Gestion des commandes",
        desc: "Chaque commande arrive dans votre espace : statut, client, montant, suivi jusqu'à la livraison.",
        plan: "Gratuit",
      },
    ],
  },
  {
    id: "piloter",
    title: "Piloter",
    subtitle: "Des chiffres clairs pour prendre les bonnes décisions.",
    items: [
      {
        icon: LayoutDashboardIcon,
        title: "Tableau de bord",
        desc: "Chiffre d'affaires et nombre de commandes en un coup d'œil.",
        plan: "Gratuit",
      },
      {
        icon: BarChartIcon,
        title: "Statistiques essentielles",
        desc: "Revenu du mois et évolution de vos revenus sur 7 jours, 30 jours et 3 mois.",
        plan: "Starter",
      },
      {
        icon: BarChartIcon,
        title: "Statistiques avancées",
        desc: "Taux de commandes validées, taux de conversion, évolution des paiements mois par mois et ventes par produit.",
        plan: "Pro",
      },
      {
        icon: DownloadIcon,
        title: "Export des statistiques",
        desc: "Téléchargez vos rapports pour votre comptabilité ou vos partenaires.",
        plan: "Pro",
      },
    ],
  },
  {
    id: "grandir",
    title: "Grandir",
    subtitle: "Les outils pour vendre plus et fidéliser vos clients.",
    items: [
      {
        icon: TagIcon,
        title: "Outils promotionnels",
        desc: "Créez des promotions pour écouler un stock ou attirer de nouveaux clients.",
        plan: "Pro",
      },
      {
        icon: RefreshCwIcon,
        title: "Relances clients",
        desc: "Relancez les clients qui n'ont pas finalisé leur commande ou leur paiement.",
        plan: "Pro",
      },
      {
        icon: UserIcon,
        title: "Multi-utilisateurs",
        desc: "Donnez accès à votre équipe pour gérer la boutique à plusieurs.",
        plan: "Pro",
      },
    ],
  },
];

function PlanBadge({ plan }) {
  return (
    <span className="rounded-full bg-brand-light px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-brand-dark">
      Dès {plan}
    </span>
  );
}

export default function SellerFeatures() {
  return (
    <div>
      <Seo
        title="Fonctionnalités — ANIF Seller"
        description="Boutique en ligne, catalogue, commandes, WhatsApp, statistiques, promotions et équipe : découvrez les outils ANIF Seller."
        path="/fonctionnalites"
      />
      <PageHero
        eyebrow="Fonctionnalités"
        title="Les outils pour vendre, piloter et grandir"
        subtitle="Commencez avec l'essentiel. Débloquez des outils plus puissants à mesure que votre activité se développe."
      >
        <nav className="flex flex-wrap gap-2" aria-label="Sections">
          {GROUPS.map((g) => (
            <a
              key={g.id}
              href={`#${g.id}`}
              className="rounded-full border border-white/20 px-4 py-1.5 text-sm font-semibold text-white transition hover:border-brand hover:text-brand"
            >
              {g.title}
            </a>
          ))}
        </nav>
      </PageHero>

      {GROUPS.map((group, gi) => (
        <Section key={group.id} id={group.id} muted={gi % 2 === 1} title={group.title} subtitle={group.subtitle}>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex flex-col rounded-xl border border-black/10 bg-white p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-light text-brand-dark">
                      <Icon size={20} />
                    </div>
                    <PlanBadge plan={item.plan} />
                  </div>
                  <h3 className="mt-4 font-bold text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </Section>
      ))}

      <Section title="Et bientôt : vendre sur la marketplace">
        <div className="mx-auto max-w-3xl rounded-2xl border border-black/10 bg-brand-pale p-8">
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              "Paiement Mobile Money et carte bancaire",
              "Livraison prise en charge",
              "Référencement SEO de vos produits",
              "Commandes centralisées via anifowoche.com",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm font-medium text-ink">
                <CheckIcon size={16} className="mt-0.5 shrink-0 text-brand-dark" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <PrimaryButton to="/business">Découvrir l'offre Business</PrimaryButton>
          </div>
        </div>
      </Section>

      <CtaBanner />
    </div>
  );
}

import { Fragment } from "react";
import Seo from "../components/Seo.jsx";
import { CheckIcon, XIcon } from "../components/icons.jsx";
import { CtaBanner, FaqList, PageHero, PlanCards, Section } from "../components/seller-site/ui.jsx";
import {
  BUSINESS_TRANSACTION_FEES,
  BUSINESS_TRANSACTION_FEES_NOTE,
  PLAN_COMPARISON,
  SELLER_PLANS,
} from "../constants/sellerPlans.js";

const PRICING_FAQ = [
  {
    q: "Puis-je commencer gratuitement ?",
    a: "Oui. Le plan Gratuit permet de publier jusqu'à 50 produits et de recevoir 5 commandes par mois, sans limite de durée. Il sert à découvrir la plateforme.",
  },
  {
    q: "Que se passe-t-il si j'atteins 5 commandes en un mois avec le plan Gratuit ?",
    a: "Votre boutique publique est masquée jusqu'au mois suivant. Elle réapparaît automatiquement au début du mois, ou immédiatement si vous passez à une offre payante.",
  },
  {
    q: "Qu'est-ce que l'offre de lancement Starter ?",
    a: "Le plan Starter coûte 2 000 F/mois pendant les 3 premiers mois, puis 5 000 F/mois.",
  },
  {
    q: "Puis-je changer d'offre à tout moment ?",
    a: "Oui. Vous pouvez passer à une offre supérieure depuis la page « Mon abonnement » de votre espace vendeur. En repassant au plan Gratuit, vous perdez l'accès aux fonctionnalités payantes.",
  },
  {
    q: "Mes produits apparaissent-ils sur anifowoche.com ?",
    a: "Les produits des boutiques sur le plan Gratuit restent sur leur vitrine. Avec une offre payante, vos produits peuvent être affichés sur le catalogue anifowoche.com.",
  },
  {
    q: "Quand l'offre Business sera-t-elle disponible ?",
    a: `Prochainement. Elle demandera une vérification d'identité et la signature numérique d'un contrat. ${BUSINESS_TRANSACTION_FEES} ${BUSINESS_TRANSACTION_FEES_NOTE}`,
  },
];

function Cell({ value }) {
  if (value === true) {
    return (
      <>
        <CheckIcon size={18} className="mx-auto text-brand-dark" />
        <span className="sr-only">Inclus</span>
      </>
    );
  }
  if (value === false) {
    return (
      <>
        <XIcon size={16} className="mx-auto text-black/25" />
        <span className="sr-only">Non inclus</span>
      </>
    );
  }
  return <span className="text-sm font-semibold text-ink">{value}</span>;
}

function ComparisonTable() {
  return (
    <div className="overflow-x-auto rounded-xl border border-black/10">
      <table className="w-full min-w-[640px] border-collapse bg-white text-left">
        <thead>
          <tr className="border-b border-black/10 bg-surface-muted">
            <th scope="col" className="w-2/5 px-5 py-4 text-sm font-bold text-ink">Fonctionnalité</th>
            {SELLER_PLANS.map((p) => (
              <th key={p.code} scope="col" className={`px-3 py-4 text-center text-sm font-bold ${p.highlight ? "text-brand-dark" : "text-ink"}`}>
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PLAN_COMPARISON.map((group) => (
            <Fragment key={group.group}>
              <tr className="bg-brand-pale">
                <th colSpan={SELLER_PLANS.length + 1} scope="colgroup" className="px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-brand-dark">
                  {group.group}
                </th>
              </tr>
              {group.rows.map((row) => (
                <tr key={row.label} className="border-t border-black/5">
                  <th scope="row" className="px-5 py-3 text-sm font-medium text-ink">{row.label}</th>
                  {row.values.map((v, i) => (
                    <td key={SELLER_PLANS[i].code} className="px-3 py-3 text-center">
                      <Cell value={v} />
                    </td>
                  ))}
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function SellerPricing() {
  return (
    <div>
      <Seo
        title="Tarifs — Vendre en ligne"
        description="Gratuit, Starter, Pro et Business : comparez nos offres et choisissez celle qui correspond à votre commerce."
        path="/tarifs"
      />
      <PageHero
        eyebrow="Tarifs"
        title="Des offres simples, en francs CFA"
        subtitle="Commencez gratuitement, puis choisissez l'offre adaptée à votre activité. Sans engagement."
      />

      <Section className="-mt-4">
        <PlanCards />
        <p className="mt-6 text-center text-xs text-muted">Prix mensuels en francs CFA (XOF).</p>
      </Section>

      <Section id="comparatif" muted title="Comparer les offres" subtitle="Toutes les fonctionnalités, offre par offre.">
        <ComparisonTable />
      </Section>

      <Section title="Questions sur les tarifs">
        <div className="mx-auto max-w-3xl">
          <FaqList items={PRICING_FAQ} />
        </div>
      </Section>

      <CtaBanner title="Commencez gratuitement dès aujourd'hui" />
    </div>
  );
}

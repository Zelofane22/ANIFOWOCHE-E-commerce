import { Link } from "react-router";
import { ArrowRightIcon, CheckIcon } from "../icons.jsx";
import { SELLER_PLANS, formatXof } from "../../constants/sellerPlans.js";

export function PageHero({ eyebrow, title, subtitle, children }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-charcoal via-charcoal to-coal">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand/15 via-transparent to-transparent" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 md:py-20">
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">{eyebrow}</p>
        )}
        <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight text-white md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-base leading-7 text-white/70 md:text-lg">{subtitle}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}

export function Section({ id, title, subtitle, muted = false, children, className = "" }) {
  return (
    <section id={id} className={`scroll-mt-20 py-16 md:py-20 ${muted ? "border-y border-black/10 bg-surface-muted" : ""} ${className}`}>
      <div className="mx-auto max-w-7xl px-4">
        {(title || subtitle) && (
          <div className="mx-auto max-w-2xl text-center">
            {title && <h2 className="text-2xl font-bold text-ink md:text-3xl">{title}</h2>}
            {subtitle && <p className="mt-3 text-muted">{subtitle}</p>}
          </div>
        )}
        <div className={title || subtitle ? "mt-10" : ""}>{children}</div>
      </div>
    </section>
  );
}

export function PrimaryButton({ to, children, className = "" }) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-6 py-3 font-bold text-white transition hover:bg-brand-medium ${className}`}
    >
      {children}
      <ArrowRightIcon size={16} />
    </Link>
  );
}

export function GhostButton({ to, children, dark = true }) {
  const color = dark
    ? "border-white/25 text-white hover:border-brand hover:text-brand"
    : "border-black/15 text-ink hover:border-brand hover:text-brand-dark";
  return (
    <Link to={to} className={`inline-flex items-center justify-center rounded-lg border px-6 py-3 font-semibold transition ${color}`}>
      {children}
    </Link>
  );
}

export function FeatureCard({ icon: Icon, title, desc, children }) {
  return (
    <div className="rounded-xl border border-black/10 bg-white p-6 transition hover:border-brand/40 hover:shadow-sm">
      {Icon && (
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-light text-brand-dark">
          <Icon size={20} />
        </div>
      )}
      <h3 className="mt-4 font-bold text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-muted">{desc}</p>
      {children}
    </div>
  );
}

export function CtaBanner({
  title = "Prêt à lancer votre boutique ?",
  subtitle = "Inscription gratuite en 2 minutes. Aucune carte bancaire demandée.",
}) {
  return (
    <section className="bg-gradient-to-br from-charcoal to-coal py-16">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 text-center md:flex-row md:justify-between md:text-left">
        <div>
          <h2 className="text-2xl font-bold text-white md:text-3xl">{title}</h2>
          <p className="mt-2 text-white/60">{subtitle}</p>
        </div>
        <PrimaryButton to="/register" className="shrink-0">Créer ma boutique</PrimaryButton>
      </div>
    </section>
  );
}

function PlanPrice({ plan }) {
  if (plan.price === 0) {
    return (
      <p className="mt-5">
        <span className="text-4xl font-bold text-ink">0 F</span>
        <span className="text-sm text-muted"> /mois</span>
      </p>
    );
  }
  if (plan.promoPrice) {
    return (
      <div className="mt-5">
        <p>
          <span className="text-4xl font-bold text-ink">{formatXof(plan.promoPrice)}</span>
          <span className="text-sm text-muted"> /mois</span>
        </p>
        <p className="mt-1 text-xs text-muted">
          Offre de lancement les {plan.promoMonths} premiers mois, puis {formatXof(plan.price)}/mois
        </p>
      </div>
    );
  }
  return (
    <p className="mt-5">
      <span className="text-4xl font-bold text-ink">{formatXof(plan.price)}</span>
      <span className="text-sm text-muted"> /mois</span>
    </p>
  );
}

export function PlanCards({ compact = false }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      {SELLER_PLANS.map((plan) => {
        const border = plan.highlight ? "border-2 border-brand shadow-md" : "border border-black/10";
        return (
          <article key={plan.code} className={`relative flex flex-col rounded-xl bg-white p-6 ${border}`}>
            {plan.highlight && (
              <span className="absolute -top-3 left-6 rounded-full bg-brand px-3 py-0.5 text-xs font-bold text-white">
                Recommandé
              </span>
            )}
            {plan.comingSoon && (
              <span className="absolute -top-3 left-6 rounded-full bg-charcoal px-3 py-0.5 text-xs font-bold text-white">
                Bientôt disponible
              </span>
            )}
            <h3 className="text-xl font-bold text-ink">{plan.name}</h3>
            <p className="mt-1 text-sm font-semibold text-brand-dark">{plan.tagline}</p>
            <p className="mt-2 text-sm text-muted">{plan.audience}</p>
            <PlanPrice plan={plan} />
            {!compact && plan.includes && <p className="mt-6 text-xs font-bold uppercase tracking-wide text-muted">{plan.includes}</p>}
            <ul className={`${!compact && plan.includes ? "mt-3" : "mt-6"} flex-1 space-y-3`}>
              {(compact ? plan.features.slice(0, 4) : plan.features).map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-ink">
                  <CheckIcon size={16} className="mt-0.5 shrink-0 text-brand-dark" />
                  {item}
                </li>
              ))}
            </ul>
            {!compact && plan.note && <p className="mt-4 rounded-lg bg-surface-muted p-3 text-xs leading-5 text-muted">{plan.note}</p>}
            {plan.comingSoon ? (
              <Link
                to="/business"
                className="mt-6 flex items-center justify-center rounded-lg border border-black/15 px-5 py-2.5 font-bold text-ink transition hover:border-brand hover:text-brand-dark"
              >
                En savoir plus
              </Link>
            ) : (
              <Link
                to="/register"
                className={`mt-6 flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-bold transition ${
                  plan.highlight
                    ? "bg-brand text-white hover:bg-brand-medium"
                    : "border border-brand/40 text-brand-dark hover:bg-brand-light"
                }`}
              >
                {plan.cta}
                <ArrowRightIcon size={16} />
              </Link>
            )}
          </article>
        );
      })}
    </div>
  );
}

export function FaqList({ items }) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <details key={item.q} className="group rounded-xl border border-black/10 bg-white">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-ink transition hover:text-brand-dark">
            {item.q}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 transition group-open:rotate-180" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <div className="border-t border-black/10 px-5 py-4 text-sm leading-7 text-muted">{item.a}</div>
        </details>
      ))}
    </div>
  );
}

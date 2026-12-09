import { useId, useState } from "react";
import { formatXof } from "../../utils/format.js";
import { METRIC_INFO } from "./statsMetrics.js";
import {
  ActivityBars,
  InfoHint,
  PeriodChange,
  ProGateDesktop as ProGate,
  ProUpsellBanner,
  RevenueBars,
  StatusBreakdown,
} from "./StatsDesktopUi.jsx";

const TABS = [
  { key: "sales", label: "Ventes" },
  { key: "products", label: "Produits" },
  { key: "activity", label: "Activité" },
];

/**
 * Corps mobile (< lg) de la page Statistiques : 4 indicateurs compacts puis
 * des onglets pour n'afficher qu'un groupe de blocs à la fois.
 * L'en-tête (CA, période, export) est rendu par SellerStats.
 */
export default function StatsMobile({
  kpi,
  averageRevenue,
  averageUnit,
  chartData,
  statusData,
  totalStatusOrders,
  weekdayData,
  hourData,
  hasActivity,
  peakLabel,
  productData,
  categoryData,
  hasAdvancedStats,
  error = null,
}) {
  const [tab, setTab] = useState("sales");
  const baseId = useId();
  const orders = kpi?.orders || 0;
  const validationRate = Number(kpi?.conversion_rate || 0);

  return (
    <div className="space-y-4 px-4 sm:px-0">
      {error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <MiniStat
          label="Commandes"
          value={orders}
          info={METRIC_INFO.orders}
          change={{ percentage: kpi?.orders_change, amount: kpi?.orders_change_count, type: "count" }}
        />
        <MiniStat label="Panier moyen" value={formatXof(kpi?.avg_order_value)} info={METRIC_INFO.avgOrder} />
        <MiniStat
          label={`Moyenne / ${averageUnit}`}
          value={formatXof(Math.round(averageRevenue))}
          info={METRIC_INFO.dailyAverage}
        />
        <MiniStat label="Taux de validation" value={`${validationRate}%`} info={METRIC_INFO.validation}>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-gray-100">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(validationRate, 100)}%` }} />
          </div>
        </MiniStat>
      </div>

      <div role="tablist" aria-label="Sections des statistiques" className="flex gap-1 rounded-xl bg-[#F4F4F8] p-1">
        {TABS.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              id={`${baseId}-tab-${item.key}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`${baseId}-panel-${item.key}`}
              onClick={() => setTab(item.key)}
              className={`flex-1 rounded-lg px-3 py-2 text-xs transition ${
                active ? "bg-white font-bold text-ink shadow-sm" : "font-semibold text-muted"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel-${tab}`}
        aria-labelledby={`${baseId}-tab-${tab}`}
        className="space-y-4"
      >
        {tab === "sales" && (
          <Section title="Évolution du chiffre d'affaires" info={METRIC_INFO.revenueChart}>
            <RevenueBars data={chartData} height={220} />
          </Section>
        )}

        {tab === "products" && (
          <>
            <MobileTopProducts products={productData} />
            <MobileCategories categories={categoryData} />
          </>
        )}

        {tab === "activity" && (
          <>
            {!hasAdvancedStats && (
              <ProUpsellBanner text="Répartition et heures d'activité sont réservées à l'offre Pro." />
            )}
            <ProGate locked={!hasAdvancedStats}>
              <Section title="Répartition des commandes" subtitle="Par statut, toutes périodes" info={METRIC_INFO.statusBreakdown}>
                <StatusBreakdown data={statusData} total={totalStatusOrders} size={144} />
              </Section>
            </ProGate>
            <ProGate locked={!hasAdvancedStats}>
              <Section
                title="Jours et heures de forte activité"
                subtitle={hasActivity ? `Pic : ${peakLabel}` : "Pas assez de commandes sur cette période."}
                info={METRIC_INFO.activityDays}
              >
                {hasActivity && (
                  <div className="space-y-4">
                    <ActivityBars data={weekdayData} height={130} />
                    <ActivityBars data={hourData} interval={3} height={130} />
                  </div>
                )}
              </Section>
            </ProGate>
          </>
        )}
      </div>
    </div>
  );
}

function MiniStat({ label, value, info, change = null, children }) {
  return (
    <div className="rounded-2xl border border-black/[0.05] bg-white p-3.5 shadow-sm">
      <div className="flex items-center gap-1.5">
        <p className="truncate text-[10px] font-bold uppercase tracking-wider text-gray-400">{label}</p>
        <InfoHint label={label} text={info} />
      </div>
      <p className="mt-1.5 truncate text-xl font-bold text-gray-900">{value}</p>
      {change && <PeriodChange {...change} className="mt-1 flex-wrap gap-x-1 gap-y-0 text-[10px]" />}
      {children}
    </div>
  );
}

function Section({ title, subtitle, info, aside, children, bodyClassName = "p-4" }) {
  return (
    <section className="rounded-2xl border border-black/[0.05] bg-white shadow-sm">
      <div className={bodyClassName}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-bold text-gray-900">{title}</h2>
              {info && <InfoHint label={title} text={info} />}
            </div>
            {subtitle && <p className="mt-0.5 text-xs text-gray-400">{subtitle}</p>}
          </div>
          {aside}
        </div>
        {children}
      </div>
    </section>
  );
}

function MobileTopProducts({ products }) {
  const maxRevenue = Math.max(...products.map((p) => Number(p.revenue) || 0), 1);
  return (
    <Section
      title="Top produits"
      info={METRIC_INFO.topProducts}
      bodyClassName="pt-4"
      aside={<span className="px-4 text-[10px] font-bold uppercase tracking-wider text-gray-400">Top {products.length}</span>}
    >
      {products.length ? (
        <ul className="-mt-1">
          {products.map((product, index) => {
            const revenue = Number(product.revenue) || 0;
            return (
              <li key={product.id || product.name} className="border-t border-black/[0.04] px-4 py-3">
                <div className="mb-1.5 flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FEF9E7] text-[10px] font-bold text-[#8B6604]">{index + 1}</span>
                  <p className="min-w-0 flex-1 truncate text-sm font-semibold text-gray-900">{product.name}</p>
                  <p className="whitespace-nowrap text-sm font-bold text-gray-900">{formatXof(revenue)}</p>
                </div>
                <div className="flex items-center gap-3 pl-9">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                    <div className="h-full rounded-full bg-[#C99F08]" style={{ width: `${(revenue / maxRevenue) * 100}%` }} />
                  </div>
                  <span className="whitespace-nowrap text-[10px] text-gray-400">
                    {product.quantity} vente{product.quantity > 1 ? "s" : ""}
                  </span>
                </div>
                <PeriodChange
                  percentage={product.revenue_change}
                  amount={product.revenue_change_amount}
                  className="mt-1 flex-wrap gap-x-1 pl-9 text-[10px]"
                />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="px-4 pb-8 pt-4 text-center text-sm text-gray-400">Aucun produit vendu sur cette période.</p>
      )}
    </Section>
  );
}

function MobileCategories({ categories }) {
  if (!categories.length) return null;
  return (
    <Section title="Ventes par catégorie" info={METRIC_INFO.categories}>
      <ul className="space-y-2">
        {categories.map((category) => (
          <li key={category.name} className="flex items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs">
            <div className="min-w-0">
              <span className="block truncate font-medium text-gray-600">{category.name}</span>
              <PeriodChange
                percentage={category.total_change}
                amount={category.total_change_amount}
                className="mt-0.5 flex-wrap gap-x-1 text-[10px]"
              />
            </div>
            <span className="whitespace-nowrap font-bold text-gray-900">{formatXof(category.total)}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

import { CheckIcon, DollarSignIcon, ShoppingBagIcon, TrendingUpIcon } from "../icons.jsx";
import { formatXof } from "../../utils/format.js";
import { METRIC_INFO } from "./statsMetrics.js";
import {
  ActivityBars,
  Card,
  CategoriesCard,
  KpiCard,
  ProGateDesktop,
  ProUpsellBanner,
  RevenueBars,
  StatusBreakdown,
  TopProductsCard,
} from "./StatsDesktopUi.jsx";
import CustomRangeFields from "./CustomRangeFields.jsx";

/**
 * Vue desktop (>= lg) de la page Statistiques.
 * Données, période et export sont gérés par SellerStats ; tout arrive en props.
 */
export default function StatsDesktop({
  periodLabel,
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
  customRange = null,
  error = null,
}) {
  const locked = !hasAdvancedStats;
  const orders = kpi?.orders || 0;
  const validationRate = Number(kpi?.conversion_rate || 0);
  const activePoints = chartData.length;
  const plural = activePoints > 1;

  return (
    <div className="space-y-6 px-8 pt-7 pb-8">
      {locked && (
        <ProUpsellBanner text="Répartition des commandes et heures de forte activité sont réservées à l'offre Pro." />
      )}

      {customRange && (
        <div className="rounded-2xl border border-black/[0.07] bg-white px-6 py-4">
          <CustomRangeFields {...customRange} />
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-5 py-3 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      <div className="grid grid-cols-4 gap-5">
        <KpiCard
          label="Chiffre d'affaires"
          value={formatXof(kpi?.revenue)}
          sub={periodLabel}
          change={{ percentage: kpi?.revenue_change, amount: kpi?.revenue_change_amount }}
          icon={DollarSignIcon}
          tone="brand"
          info={METRIC_INFO.revenue}
        />
        <KpiCard
          label="Commandes"
          value={orders}
          sub={periodLabel}
          change={{ percentage: kpi?.orders_change, amount: kpi?.orders_change_count, type: "count" }}
          icon={ShoppingBagIcon}
          tone="blue"
          info={METRIC_INFO.orders}
        />
        <KpiCard
          label="Panier moyen"
          value={formatXof(kpi?.avg_order_value)}
          sub={`${formatXof(Math.round(averageRevenue))} / ${averageUnit} actif`}
          icon={TrendingUpIcon}
          tone="amber"
          info={METRIC_INFO.avgOrder}
        />
        <KpiCard
          label="Taux de validation"
          value={`${validationRate}%`}
          sub="commandes non annulées"
          icon={CheckIcon}
          tone="emerald"
          progress={validationRate}
          progressClass="bg-emerald-500"
          info={METRIC_INFO.validation}
        />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_360px] items-stretch gap-5">
        <Card
          title="Évolution du chiffre d'affaires"
          subtitle={periodLabel}
          info={METRIC_INFO.revenueChart}
          aside={
            <span className="whitespace-nowrap rounded-full bg-[#F4F4F8] px-2.5 py-1 text-xs font-bold text-muted">
              {activePoints} {averageUnit}{plural && averageUnit !== "mois" ? "s" : ""} actif{plural ? "s" : ""}
            </span>
          }
        >
          <RevenueBars data={chartData} height={280} />
        </Card>

        <ProGateDesktop locked={locked}>
          <Card
            title="Répartition des commandes"
            subtitle="Par statut, toutes périodes"
            info={METRIC_INFO.statusBreakdown}
            className="h-full"
          >
            <StatusBreakdown data={statusData} total={totalStatusOrders} />
          </Card>
        </ProGateDesktop>
      </div>

      <ProGateDesktop locked={locked}>
        <div className="grid grid-cols-2 gap-5">
          <Card
            title="Jours de forte activité"
            subtitle={hasActivity ? `Pic : ${peakLabel}` : "Pas assez de commandes sur cette période."}
            info={METRIC_INFO.activityDays}
          >
            {hasActivity ? <ActivityBars data={weekdayData} /> : <EmptyActivity />}
          </Card>
          <Card
            title="Heures de forte activité"
            subtitle="Commandes par heure de la journée"
            info={METRIC_INFO.activityHours}
          >
            {hasActivity ? <ActivityBars data={hourData} interval={2} /> : <EmptyActivity />}
          </Card>
        </div>
      </ProGateDesktop>

      <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-5">
        <TopProductsCard products={productData} info={METRIC_INFO.topProducts} />
        <CategoriesCard categories={categoryData} info={METRIC_INFO.categories} />
      </div>
    </div>
  );
}

function EmptyActivity() {
  return (
    <div className="flex h-[180px] items-center justify-center rounded-xl bg-[#F9F9FB] text-sm text-[#9CA3AF]">
      Aucune donnée
    </div>
  );
}

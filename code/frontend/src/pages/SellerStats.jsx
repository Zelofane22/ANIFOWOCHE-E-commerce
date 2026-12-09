import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  FileTextIcon,
  LockIcon,
} from "../components/icons.jsx";
import { exportSellerReport, getSellerDashboard } from "../api/seller.js";
import SellerShell from "../components/seller/SellerShell.jsx";
import StatsDesktop from "../components/seller/StatsDesktop.jsx";
import StatsMobile from "../components/seller/StatsMobile.jsx";
import CustomRangeFields from "../components/seller/CustomRangeFields.jsx";
import { InfoHint, PeriodChange } from "../components/seller/StatsDesktopUi.jsx";
import { METRIC_INFO } from "../components/seller/statsMetrics.js";
import { useAuth } from "../context/useAuth.js";
import { formatXof } from "../utils/format.js";
import { extractErrorMessage } from "../utils/apiError.js";

const STATUS_META = {
  received: { label: "Reçues", color: "#C99F08" },
  prepared: { label: "En préparation", color: "#2563EB" },
  delivered: { label: "Livrées", color: "#059669" },
  cancelled: { label: "Annulées", color: "#DC2626" },
};

const FALLBACK_COLOR = "#7C3AED";

// "month" = mois calendaire navigable ; "custom" = dates Du/Au ; sinon N derniers jours.
const PRESETS = [
  { key: "month", label: "Mois" },
  { key: "7j", days: 7, label: "7 j", long: "7 derniers jours" },
  { key: "30j", days: 30, label: "30 j", long: "30 derniers jours" },
  { key: "3m", days: 90, label: "3 mois", long: "3 derniers mois" },
  { key: "custom", label: "Perso" },
];

// Au-delà, le backend agrège le graphique par mois (MONTHLY_CHART_MIN_DAYS).
const MONTHLY_CHART_MIN_DAYS = 92;

const DAY_LABELS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const DAY_FULL = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

// Date locale au format YYYY-MM-DD (toISOString décalerait d'un jour en UTC+1).
function toIsoDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function getMonthBounds(reference) {
  const year = reference.getFullYear();
  const month = reference.getMonth();
  return {
    date_from: toIsoDate(new Date(year, month, 1)),
    date_to: toIsoDate(new Date(year, month + 1, 0)),
  };
}

function formatMonthLabel(date) {
  const label = date.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function formatShortDate(iso) {
  const [year, month, day] = iso.split("-");
  return year && month && day ? `${day}/${month}/${year}` : iso;
}

function daysBetween(fromIso, toIso) {
  return Math.round((new Date(toIso) - new Date(fromIso)) / 86400000) + 1;
}

export default function SellerStats() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [preset, setPreset] = useState("month");
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(false);

  const touchStartX = useRef(null);
  const touchStartY = useRef(null);

  useEffect(() => {
    if (!authLoading && !user) navigate("/login");
  }, [authLoading, navigate, user]);

  const customInvalid = preset === "custom" && Boolean(dateFrom && dateTo) && dateFrom > dateTo;

  // null tant que la période personnalisée est incomplète : on garde les données affichées.
  const params = useMemo(() => {
    if (preset === "custom") {
      return dateFrom && dateTo && dateFrom <= dateTo ? { date_from: dateFrom, date_to: dateTo } : null;
    }
    if (preset === "month") return getMonthBounds(currentMonth);
    const selected = PRESETS.find((p) => p.key === preset);
    return { period: selected.days };
  }, [preset, currentMonth, dateFrom, dateTo]);

  useEffect(() => {
    if (!user || !params) return undefined;
    let cancelled = false;
    // Les données précédentes restent visibles pendant le chargement de la nouvelle période.
    getSellerDashboard(params)
      .then((response) => {
        if (!cancelled) {
          setData(response);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(extractErrorMessage(err) || "Erreur de chargement");
      });
    return () => { cancelled = true; };
  }, [user, params]);

  const goToPreviousMonth = useCallback(() => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  }, []);

  const goToNextMonth = useCallback(() => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  }, []);

  const handleTouchStart = useCallback((e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }, []);

  // Swipe horizontal sur l'en-tête mobile = mois précédent / suivant (mode « Mois » uniquement).
  const handleTouchEnd = useCallback((e) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (preset !== "month") return;
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
      if (deltaX < 0) goToNextMonth();
      else goToPreviousMonth();
    }
  }, [goToNextMonth, goToPreviousMonth, preset]);

  const handleExport = useCallback(async () => {
    if (!params) return;
    setExporting(true);
    setError(null);
    try {
      const blob = await exportSellerReport(params);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `rapport-ventes-${toIsoDate(new Date())}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(extractErrorMessage(err) || "Export impossible pour le moment.");
    } finally {
      setExporting(false);
    }
  }, [params]);

  if (!data) {
    return (
      <SellerShell>
        {error && !authLoading ? (
          <p role="alert" className="mx-auto max-w-2xl px-4 pt-8 text-center text-sm text-red-500">{error}</p>
        ) : (
          <>
            <div className="mx-auto max-w-3xl space-y-4 px-4 pt-6 lg:hidden">
              <div className="h-40 animate-pulse rounded-2xl bg-gray-200" />
              <div className="grid grid-cols-2 gap-3">
                {[0, 1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-gray-200" />)}
              </div>
              <div className="h-64 animate-pulse rounded-2xl bg-gray-200" />
            </div>
            <div className="hidden animate-pulse space-y-6 px-8 pt-7 lg:block">
              <div className="grid grid-cols-4 gap-5">
                {[0, 1, 2, 3].map((i) => <div key={i} className="h-[132px] rounded-2xl bg-gray-200" />)}
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-5">
                <div className="h-[360px] rounded-2xl bg-gray-200" />
                <div className="h-[360px] rounded-2xl bg-gray-200" />
              </div>
            </div>
          </>
        )}
      </SellerShell>
    );
  }

  // --- Données dérivées ---------------------------------------------------
  const kpi = data.kpi || {};
  const chartData = (data.sales_chart || []).map((point) => ({
    label: point.day,
    value: Number(point.total) || 0,
  }));
  const averageRevenue = chartData.length
    ? chartData.reduce((sum, point) => sum + point.value, 0) / chartData.length
    : 0;
  const statusData = Object.entries(data.status_distribution || {}).map(([status, value]) => ({
    name: STATUS_META[status]?.label || status,
    value,
    color: STATUS_META[status]?.color || FALLBACK_COLOR,
  }));
  const totalStatusOrders = statusData.reduce((sum, item) => sum + item.value, 0);
  const activity = data.activity;
  const hasActivity = Boolean(activity && activity.peak_hour !== null);
  const weekdayData = (activity?.by_weekday || []).map((value, i) => ({ label: DAY_LABELS[i], value, peak: i === activity.peak_weekday }));
  const hourData = (activity?.by_hour || []).map((value, h) => ({ label: `${h}h`, value, peak: h === activity.peak_hour }));
  const peakLabel = hasActivity ? `${DAY_FULL[activity.peak_weekday]} vers ${activity.peak_hour}h` : "";

  const plan = data.seller?.plan ?? "FREE";
  const hasAdvancedStats = plan === "PRO" || plan === "BUSINESS";
  const exportAllowed = data.seller?.limits?.features?.exports !== false;

  const monthLabel = formatMonthLabel(currentMonth);
  const customReady = Boolean(dateFrom && dateTo) && !customInvalid;
  let periodLabel;
  if (preset === "month") periodLabel = monthLabel;
  else if (preset === "custom") {
    periodLabel = customReady ? `Du ${formatShortDate(dateFrom)} au ${formatShortDate(dateTo)}` : "Période personnalisée";
  } else periodLabel = PRESETS.find((p) => p.key === preset).long;
  const averageUnit = preset === "custom" && customReady && daysBetween(dateFrom, dateTo) >= MONTHLY_CHART_MIN_DAYS
    ? "mois"
    : "jour";

  const selectPreset = (key) => {
    if (key === preset) return;
    if (key === "custom") {
      // Pré-remplit avec la période affichée : l'utilisateur part de là au lieu d'un écran figé.
      if (params?.date_from) {
        setDateFrom(params.date_from);
        setDateTo(params.date_to);
      } else if (params?.period) {
        const today = new Date();
        setDateFrom(toIsoDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - params.period + 1)));
        setDateTo(toIsoDate(today));
      }
    } else {
      setDateFrom("");
      setDateTo("");
    }
    setPreset(key);
  };

  const customRange = preset === "custom"
    ? { dateFrom, dateTo, onDateFromChange: setDateFrom, onDateToChange: setDateTo, invalid: customInvalid }
    : null;

  const viewProps = {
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
    productData: data.top_products || [],
    categoryData: data.category_breakdown || [],
    hasAdvancedStats,
    error,
  };

  // --- En-tête desktop ----------------------------------------------------
  const desktopHeader = {
    title: "Statistiques",
    subtitle: `Ventes, activité et export · ${periodLabel}`,
    actions: (
      <>
        {preset === "month" && (
          <div className="flex items-center gap-1 rounded-[10px] border border-black/[0.08] p-1">
            <button type="button" aria-label="Mois précédent" onClick={goToPreviousMonth} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-gray-100 hover:text-ink">
              <ChevronLeftIcon size={16} />
            </button>
            <span className="min-w-[120px] text-center text-sm font-bold text-ink">{monthLabel}</span>
            <button type="button" aria-label="Mois suivant" onClick={goToNextMonth} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-gray-100 hover:text-ink">
              <ChevronRightIcon size={16} />
            </button>
          </div>
        )}
        <div className="flex gap-0.5 rounded-[10px] bg-[#F4F4F8] p-[3px]" role="group" aria-label="Période">
          {PRESETS.map((p) => {
            const active = preset === p.key;
            return (
              <button
                key={p.key}
                type="button"
                aria-pressed={active}
                onClick={() => selectPreset(p.key)}
                className={`rounded-lg px-3 py-1.5 text-xs transition ${
                  active ? "bg-white font-bold text-ink shadow-sm" : "font-semibold text-muted hover:text-ink"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        {exportAllowed ? (
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting || !params}
            className="inline-flex items-center gap-2 rounded-[10px] bg-brand px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark disabled:opacity-60"
          >
            <DownloadIcon size={16} />
            {exporting ? "Préparation…" : "Exporter en CSV"}
          </button>
        ) : (
          <Link
            to="/plan"
            title="L'export des rapports est inclus dans les offres Pro et Business."
            className="inline-flex items-center gap-2 rounded-[10px] border border-black/[0.08] px-4 py-2.5 text-sm font-bold text-ink transition hover:border-brand hover:text-brand-dark"
          >
            <FileTextIcon size={16} />
            Export CSV avec Pro
          </Link>
        )}
      </>
    ),
  };

  return (
    <SellerShell seller={data.seller} header={desktopHeader}>
      <div className="hidden lg:block">
        <StatsDesktop {...viewProps} periodLabel={periodLabel} customRange={customRange} />
      </div>

      <div className="mx-auto max-w-3xl space-y-4 pb-6 lg:hidden">
        <header
          className="bg-[#111827] px-5 pb-5 pt-6 text-white sm:rounded-b-2xl sm:px-7"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="mb-4 flex items-center justify-between">
            <Link to="/dashboard" aria-label="Retour au tableau de bord" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20">
              <ChevronLeftIcon size={18} />
            </Link>
            <h1 className="text-base font-bold">Statistiques</h1>
            {exportAllowed ? (
              <button
                type="button"
                onClick={handleExport}
                disabled={exporting || !params}
                aria-label={exporting ? "Préparation de l'export" : "Exporter en CSV"}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 disabled:opacity-50"
              >
                <DownloadIcon size={16} />
              </button>
            ) : (
              <Link
                to="/plan"
                aria-label="Export CSV : inclus dans les offres Pro et Business"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/60 transition hover:bg-white/20"
              >
                <LockIcon size={15} />
              </Link>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/50">Chiffre d&apos;affaires</p>
            <InfoHint label="Chiffre d'affaires" text={METRIC_INFO.revenue} dark />
          </div>
          <p className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">{formatXof(kpi.revenue)}</p>
          <PeriodChange percentage={kpi.revenue_change} amount={kpi.revenue_change_amount} dark className="flex-wrap gap-x-1" />

          <div className="-mx-1 mt-4 flex gap-1 overflow-x-auto rounded-full bg-white/5 p-1" role="group" aria-label="Période">
            {PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                aria-pressed={preset === p.key}
                onClick={() => selectPreset(p.key)}
                className={
                  preset === p.key
                    ? "flex-1 whitespace-nowrap rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-white transition"
                    : "flex-1 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium text-gray-400 transition hover:text-white"
                }
              >
                {p.label}
              </button>
            ))}
          </div>

          {preset === "month" && (
            <div className="mt-3 flex items-center justify-between">
              <button type="button" aria-label="Mois précédent" onClick={goToPreviousMonth} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20">
                <ChevronLeftIcon size={15} />
              </button>
              <p className="text-sm font-bold">{monthLabel}</p>
              <button type="button" aria-label="Mois suivant" onClick={goToNextMonth} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20">
                <ChevronRightIcon size={15} />
              </button>
            </div>
          )}
          {customRange && (
            <div className="mt-3">
              <CustomRangeFields {...customRange} dark />
            </div>
          )}
          {preset !== "month" && !customRange && (
            <p className="mt-3 text-center text-xs text-white/50">{periodLabel}</p>
          )}
        </header>

        <StatsMobile {...viewProps} />
      </div>
    </SellerShell>
  );
}

import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeAll, describe, expect, it, vi } from "vitest";
import StatsDesktop from "./StatsDesktop.jsx";
import StatsMobile from "./StatsMobile.jsx";
import { METRIC_INFO } from "./statsMetrics.js";

beforeAll(() => {
  if (!globalThis.ResizeObserver) {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

const products = [
  { id: 1, name: "Pagne wax", revenue: 30000, quantity: 3, revenue_change: 17.5, revenue_change_amount: 5000 },
  { id: 2, name: "Sac en cuir", revenue: 12000, quantity: 1, revenue_change: -12.5, revenue_change_amount: -2000 },
];
const categories = [
  { name: "Mode", total: 30000, total_change: 8, total_change_amount: 2220 },
  { name: "Accessoires", total: 10000, total_change: -5, total_change_amount: -500 },
];
const kpi = {
  revenue: 42000,
  revenue_change: 20,
  revenue_change_amount: 7000,
  orders: 4,
  orders_change: 33.3,
  orders_change_count: 1,
  conversion_rate: 75,
  avg_order_value: 10500,
};

const baseProps = {
  kpi,
  averageRevenue: 21000,
  averageUnit: "jour",
  chartData: [{ label: "01", value: 30000 }, { label: "02", value: 12000 }],
  statusData: [{ name: "Livrées", value: 3, color: "#059669" }],
  totalStatusOrders: 3,
  weekdayData: [],
  hourData: [],
  hasActivity: false,
  peakLabel: "",
  productData: products,
  categoryData: categories,
  hasAdvancedStats: true,
};

function renderDesktop(props = {}) {
  render(
    <MemoryRouter>
      <StatsDesktop {...baseProps} periodLabel="Novembre 2026" {...props} />
    </MemoryRouter>,
  );
}

function renderMobile(props = {}) {
  render(
    <MemoryRouter>
      <StatsMobile {...baseProps} {...props} />
    </MemoryRouter>,
  );
}

describe("StatsDesktop", () => {
  it("affiche les indicateurs, leurs variations, le top produits et les catégories", () => {
    renderDesktop();
    expect(screen.getByText("Chiffre d'affaires")).toBeInTheDocument();
    expect(screen.getByText("Panier moyen")).toBeInTheDocument();
    expect(screen.getByText("Taux de validation").closest("div.rounded-2xl")).toHaveTextContent("75%");
    expect(screen.getByText("+20%")).toBeInTheDocument();
    expect(screen.getByText(/\+7.*000 F/)).toBeInTheDocument();
    expect(screen.getByText("+33.3%")).toBeInTheDocument();
    expect(screen.getByText("+1 commande")).toBeInTheDocument();
    expect(screen.getByText("Pagne wax")).toBeInTheDocument();
    expect(screen.getByText("+17.5%")).toBeInTheDocument();
    expect(screen.getByText("Accessoires")).toBeInTheDocument();
    expect(screen.getByText("-500 F")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Passer à Pro" })).not.toBeInTheDocument();
  });

  it("affiche les baisses en rouge", () => {
    renderDesktop({
      kpi: { ...kpi, revenue_change: -50, revenue_change_amount: -4000, orders_change: -50, orders_change_count: -1 },
    });
    expect(screen.getAllByText("-50%").every((node) => node.parentElement.classList.contains("text-red-600"))).toBe(true);
    expect(screen.getByText("-1 commande")).toBeInTheDocument();
  });

  it("verrouille seulement répartition et activité sur l'offre gratuite", () => {
    renderDesktop({ hasAdvancedStats: false });
    const ctas = screen.getAllByRole("link", { name: "Passer à Pro" });
    expect(ctas).toHaveLength(1);
    expect(ctas[0]).toHaveAttribute("href", "/plan");
    expect(screen.getAllByText("Offre Pro").length).toBeGreaterThan(0);
    // Top produits reste accessible (comme sur l'ancienne page Rapports).
    expect(screen.getByRole("button", { name: "Que signifie « Top produits » ?" })).toBeInTheDocument();
  });

  it("affiche la description d'une métrique via le bouton ?", () => {
    renderDesktop();
    const hint = screen.getByRole("button", { name: "Que signifie « Panier moyen » ?" });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    fireEvent.click(hint);
    expect(screen.getByRole("tooltip")).toHaveTextContent(METRIC_INFO.avgOrder);
    expect(hint).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("transmet la période personnalisée et signale une plage invalide", () => {
    const onDateToChange = vi.fn();
    renderDesktop({
      customRange: { dateFrom: "2026-11-20", dateTo: "2026-11-10", onDateFromChange: vi.fn(), onDateToChange, invalid: true },
    });
    fireEvent.change(screen.getByLabelText("Au"), { target: { value: "2026-11-25" } });
    expect(onDateToChange).toHaveBeenCalledWith("2026-11-25");
    expect(screen.getByText("La date de début doit précéder la date de fin.")).toBeInTheDocument();
  });

  it("affiche l'erreur transmise par la page", () => {
    renderDesktop({ error: "Export impossible pour le moment." });
    expect(screen.getByRole("alert")).toHaveTextContent("Export impossible pour le moment.");
  });
});

describe("StatsMobile", () => {
  it("n'affiche qu'un onglet à la fois", () => {
    renderMobile();
    expect(screen.getByRole("tab", { name: "Ventes" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Évolution du chiffre d'affaires")).toBeInTheDocument();
    expect(screen.queryByText("Pagne wax")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Produits" }));
    expect(screen.getByText("Pagne wax")).toBeInTheDocument();
    expect(screen.getByText("Accessoires")).toBeInTheDocument();
    expect(screen.queryByText("Évolution du chiffre d'affaires")).not.toBeInTheDocument();
  });

  it("propose un bouton ? sur chaque indicateur", () => {
    renderMobile();
    fireEvent.click(screen.getByRole("button", { name: "Que signifie « Taux de validation » ?" }));
    expect(screen.getByRole("tooltip")).toHaveTextContent(METRIC_INFO.validation);
  });

  it("affiche l'incitation Pro dans l'onglet Activité sur l'offre gratuite", () => {
    renderMobile({ hasAdvancedStats: false });
    fireEvent.click(screen.getByRole("tab", { name: "Activité" }));
    expect(screen.getByRole("link", { name: "Passer à Pro" })).toHaveAttribute("href", "/plan");
  });
});

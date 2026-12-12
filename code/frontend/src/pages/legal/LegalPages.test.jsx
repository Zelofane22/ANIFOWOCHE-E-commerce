// @ts-nocheck
import { render, screen, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { LEGAL_PAGES } from "../../constants/legal.js";
import CookiesPolicy from "./CookiesPolicy.jsx";
import PrivacyPolicy from "./PrivacyPolicy.jsx";
import SalesTerms from "./SalesTerms.jsx";
import TermsOfUse from "./TermsOfUse.jsx";

const PAGES = [
  { Page: PrivacyPolicy, ...LEGAL_PAGES[0] },
  { Page: CookiesPolicy, ...LEGAL_PAGES[1] },
  { Page: TermsOfUse, ...LEGAL_PAGES[2] },
  { Page: SalesTerms, ...LEGAL_PAGES[3] },
];

function renderPage(Page) {
  return render(
    <HelmetProvider>
      <MemoryRouter>
        <Page />
      </MemoryRouter>
    </HelmetProvider>
  );
}

describe("Pages légales", () => {
  it.each(PAGES)("$label : affiche le titre et un sommaire valide", ({ Page, label }) => {
    renderPage(Page);

    expect(screen.getByRole("heading", { level: 1, name: label })).toBeInTheDocument();

    const toc = screen.getByRole("navigation", { name: /sommaire/i });
    const links = within(toc).getAllByRole("link");
    expect(links.length).toBeGreaterThan(0);

    // Chaque entrée du sommaire pointe vers une section réellement rendue.
    for (const link of links) {
      const id = link.getAttribute("href").slice(1);
      expect(document.getElementById(id)).not.toBeNull();
    }
  });

  it.each(PAGES)("$label : renvoie vers les autres documents", ({ Page, path }) => {
    renderPage(Page);

    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    for (const other of LEGAL_PAGES.filter((page) => page.path !== path)) {
      expect(hrefs).toContain(other.path);
    }
  });

  it("n'expose aucun lien mort dans le contenu", () => {
    for (const { Page } of PAGES) {
      const { unmount } = renderPage(Page);
      const internalHrefs = screen
        .getAllByRole("link")
        .map((link) => link.getAttribute("href"))
        .filter((href) => href.startsWith("/"));
      for (const href of internalHrefs) {
        expect(["/", ...LEGAL_PAGES.map((page) => page.path)]).toContain(href);
      }
      unmount();
    }
  });
});

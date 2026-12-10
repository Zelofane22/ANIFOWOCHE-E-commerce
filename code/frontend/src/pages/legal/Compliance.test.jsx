// @ts-nocheck
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { APDP, SUBPROCESSORS } from "../../constants/legal.js";
import LegalConsentFields from "../../components/legal/LegalConsentFields.jsx";
import PrivacyPolicy from "./PrivacyPolicy.jsx";
import Unsubscribe from "./Unsubscribe.jsx";

vi.mock("../../api/notifications.js", () => ({
  unsubscribeFromMarketing: vi.fn(() => Promise.resolve({})),
}));

const { unsubscribeFromMarketing } = await import("../../api/notifications.js");

function renderAt(element, url = "/") {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[url]}>{element}</MemoryRouter>
    </HelmetProvider>
  );
}

describe("Conformité Code du numérique (Livre V)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("la politique nomme l'APDP et liste chaque prestataire avec son pays", () => {
    renderAt(<PrivacyPolicy />);
    expect(screen.getAllByText(new RegExp(APDP.name.replace(/[()]/g, "\\$&"))).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "apdp.bj" })).toHaveAttribute("href", APDP.url);
    for (const provider of SUBPROCESSORS) {
      expect(screen.getByText(provider.name)).toBeInTheDocument();
    }
    expect(screen.getByText(/article 427/)).toBeInTheDocument();
  });

  it("l'inscription exige l'acceptation et propose l'opposition aux relances", () => {
    const onAccept = vi.fn();
    const onOptOut = vi.fn();
    renderAt(
      <LegalConsentFields
        acceptTerms={false}
        onAcceptTermsChange={onAccept}
        marketingOptOut={false}
        onMarketingOptOutChange={onOptOut}
      />
    );
    const terms = screen.getByRole("checkbox", { name: /j'accepte les conditions/i });
    expect(terms).toBeRequired();
    fireEvent.click(terms);
    expect(onAccept).toHaveBeenCalledWith(true);
    fireEvent.click(screen.getByRole("checkbox", { name: /ne souhaite pas recevoir/i }));
    expect(onOptOut).toHaveBeenCalledWith(true);
  });

  it("la désinscription n'est enregistrée qu'après confirmation", async () => {
    renderAt(<Unsubscribe />, "/desinscription?token=abc");
    expect(unsubscribeFromMarketing).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /confirmer la désinscription/i }));
    await waitFor(() => expect(screen.getByText(/c'est noté/i)).toBeInTheDocument());
    expect(unsubscribeFromMarketing).toHaveBeenCalledWith("abc");
  });

  it("un lien sans jeton n'affiche pas de bouton", () => {
    renderAt(<Unsubscribe />, "/desinscription");
    expect(screen.queryByRole("button")).toBeNull();
  });
});

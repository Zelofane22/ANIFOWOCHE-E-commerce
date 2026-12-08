import { createContext, useEffect, useMemo, useState } from "react";
import { fetchSiteConfig } from "../api/siteConfig.js";

// eslint-disable-next-line react-refresh/only-export-components
export const SiteConfigContextValue = createContext(null);

export function SiteConfigProvider({ children, config: configOverride }) {
  const [config, setConfig] = useState(configOverride ?? null);
  const [loaded, setLoaded] = useState(Boolean(configOverride));

  // Un seul fetch au montage (sobriété numérique). Si une config est fournie
  // (prévisualisation US-54), on ne fetch pas et on se contente de ce snapshot.
  useEffect(() => {
    if (configOverride) return;
    fetchSiteConfig()
      .then((data) => setConfig(data))
      .catch(() => setConfig(null))
      .finally(() => setLoaded(true));
  }, [configOverride]);

  const theme = config?.theme ?? null;
  const sections = config?.sections ?? null;

  const value = useMemo(() => {
    const menu_items = config?.menu_items ?? [];
    const footer_blocks = config?.footer_blocks ?? [];

    // Sécurise le tri même si l'API l'a déjà fait.
    const orderedSections = sections
      ? sections.slice().sort((a, b) => a.order - b.order)
      : null;

    // Fallback : si sections indispo (API pas chargée / en échec), tout est affiché.
    const isSectionEnabled = (type) => {
      if (!sections) return true;
      return sections.some((section) => section.type === type && section.enabled);
    };

    return { config, loaded, theme, sections, orderedSections, isSectionEnabled, menu_items, footer_blocks };
  }, [config, loaded, theme, sections]);

  return (
    <SiteConfigContextValue.Provider value={value}>{children}</SiteConfigContextValue.Provider>
  );
}

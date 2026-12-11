import { Suspense, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import PageSkeleton from "../PageSkeleton.jsx";
import { ArrowRightIcon, MenuIcon, XIcon } from "../icons.jsx";
import { useAuth } from "../../context/useAuth.js";

const SITE_NAV = [
  { to: "/comment-ca-marche", label: "Comment ça marche" },
  { to: "/fonctionnalites", label: "Fonctionnalités" },
  { to: "/tarifs", label: "Tarifs" },
  { to: "/business", label: "Business" },
  { to: "/aide", label: "Aide" },
];

function Logo({ onClick }) {
  return (
    <Link to="/" onClick={onClick} className="flex shrink-0 items-center gap-2" aria-label="Espace vendeur — accueil">
      <img src="https://anifowoche.com/anifowoche-logo-seller.png" alt="" className="h-8 w-8 rounded-md object-contain" />
      <span className="text-lg font-extrabold tracking-tight text-ink">
        Espace <span className="text-brand-dark">vendeur</span>
      </span>
    </Link>
  );
}

function AccountActions({ isAuthenticated, onNavigate, stacked = false }) {
  const wrap = stacked ? "flex flex-col gap-2" : "flex items-center gap-2";
  if (isAuthenticated) {
    return (
      <div className={wrap}>
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-medium"
        >
          Mon tableau de bord
          <ArrowRightIcon size={15} />
        </Link>
      </div>
    );
  }
  return (
    <div className={wrap}>
      <Link
        to="/login"
        onClick={onNavigate}
        className="inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold text-ink transition hover:text-brand-dark"
      >
        Se connecter
      </Link>
      <Link
        to="/register"
        onClick={onNavigate}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-medium"
      >
        Commencer à vendre
      </Link>
    </div>
  );
}

function Header() {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const linkClass = ({ isActive }) =>
    `relative px-3 py-2 text-sm font-semibold transition ${
      isActive ? "text-brand-dark" : "text-ink hover:text-brand-dark"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <Logo onClick={close} />
        <nav className="hidden items-center lg:flex" aria-label="Navigation principale">
          {SITE_NAV.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && <span className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded bg-brand" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="hidden lg:block">
          <AccountActions isAuthenticated={isAuthenticated} />
        </div>
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-surface-muted lg:hidden"
          aria-expanded={open}
          aria-controls="seller-site-menu"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <XIcon size={22} /> : <MenuIcon size={22} />}
        </button>
      </div>
      {open && (
        <div id="seller-site-menu" className="border-t border-black/10 bg-white px-4 pb-6 pt-2 lg:hidden">
          <nav className="flex flex-col" aria-label="Navigation mobile">
            {SITE_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={close}
                className={({ isActive }) =>
                  `border-b border-black/5 py-3.5 text-base font-semibold ${isActive ? "text-brand-dark" : "text-ink"}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-5">
            <AccountActions isAuthenticated={isAuthenticated} onNavigate={close} stacked />
          </div>
        </div>
      )}
    </header>
  );
}

const FOOTER_COLUMNS = [
  {
    title: "Démarrer",
    links: [
      { to: "/comment-ca-marche", label: "Comment ça marche" },
      { to: "/tarifs", label: "Tarifs et offres" },
      { to: "/register", label: "Créer ma boutique" },
    ],
  },
  {
    title: "Développer",
    links: [
      { to: "/fonctionnalites", label: "Fonctionnalités" },
      { to: "/business", label: "ANIFOWOCHE Business" },
      { to: "/tarifs#comparatif", label: "Comparer les offres" },
    ],
  },
  {
    title: "Aide",
    links: [
      { to: "/aide", label: "Questions fréquentes" },
      { to: "/aide#guides", label: "Guides vendeur" },
      { to: "/login", label: "Espace vendeur" },
    ],
  },
];

function Footer() {
  return (
    <footer className="bg-charcoal text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[1.3fr_repeat(3,1fr)]">
        <div>
          <p className="text-lg font-extrabold">
            Espace <span className="text-brand">vendeur</span>
          </p>
          <p className="mt-3 max-w-xs text-sm leading-6 text-white/60">
            La plateforme qui aide les commerçants du Bénin, puis de toute l'Afrique, à vendre en ligne.
          </p>
          <a
            href="https://anifowoche.com"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-light"
          >
            Visiter la marketplace anifowoche.com
            <ArrowRightIcon size={14} />
          </a>
        </div>
        {FOOTER_COLUMNS.map((col) => (
          <div key={col.title}>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-white/50">{col.title}</p>
            <ul className="mt-4 space-y-3">
              {col.links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-white/80 transition hover:text-brand">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-white/50 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} ANIFOWOCHE. Tous droits réservés.</p>
          <p>Fait au Bénin, pour l'Afrique.</p>
        </div>
      </div>
    </footer>
  );
}

export default function SellerSiteLayout() {
  const location = useLocation();

  // Ancre (#tarifs, #guides…) : défile vers la section après le rendu.
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const timer = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 80);
    return () => clearTimeout(timer);
  }, [location.pathname, location.hash]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />
      <div className="flex-1">
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </div>
      <Footer />
    </div>
  );
}

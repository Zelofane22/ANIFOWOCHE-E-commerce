import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { fetchBanners } from "../api/content.js";
import ProductImage from "./ProductImage.jsx";
import SmartLink from "./home/SmartLink.jsx";

// Contenu de secours si aucune bannière publiée n'est disponible.
const DEFAULT_HERO = {
  eyebrow: "ANIFOWOCHE",
  title: "Le marché du Benin",
  subtitle: "Achetez les objets du quotidient",
  ctaLabel: "Découvrir la collection",
  ctaUrl: "/catalogue",
};

const SLIDE_INTERVAL_MS = 4500;
const MAX_SLIDES = 8;

// Section héro de la page d'accueil, façon marketplace :
// - à gauche, un carrousel (Swiper) des bannières promo publiées depuis l'admin
//   (modèle content.Banner). Sans bannière, il retombe sur les produits actifs ;
// - à droite (desktop), deux tuiles promo : la meilleure remise et la nouveauté.
// `products` est fourni par Home (un seul appel /products/ pour toute la page).
export default function HeroSection({ products = [] }) {
  const [banners, setBanners] = useState(null);

  useEffect(() => {
    let ignore = false;
    fetchBanners()
      .then((data) => {
        if (!ignore) setBanners(data?.results ?? data ?? []);
      })
      .catch(() => !ignore && setBanners([]));
    return () => {
      ignore = true;
    };
  }, []);

  const withImage = products.filter((product) => product.slug && product.image);

  const slides =
    Array.isArray(banners) && banners.length > 0
      ? banners.slice(0, MAX_SLIDES).map((banner) => ({
          key: `banner-${banner.id ?? banner.title}`,
          image: banner.image || null,
          to: banner.link_url || DEFAULT_HERO.ctaUrl,
          title: banner.title || DEFAULT_HERO.title,
          subtitle: banner.subtitle || "",
          cta: DEFAULT_HERO.ctaLabel,
        }))
      : withImage.slice(0, MAX_SLIDES).map((product) => ({
          key: `product-${product.slug}`,
          image: product.image,
          to: `/produits/${product.slug}`,
          title: product.name,
          subtitle: product.category?.name || DEFAULT_HERO.subtitle,
          cta: "Voir le produit",
        }));

  const bestDeal = [...withImage]
    .filter((product) => product.discount_percent > 0)
    .sort((a, b) => b.discount_percent - a.discount_percent)[0];
  const newest = [...withImage].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  )[0];

  return (
    <section className="bg-surface-muted">
      <div className="mx-auto grid max-w-7xl gap-3 px-4 py-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="hero-swiper relative h-64 overflow-hidden rounded-2xl bg-charcoal text-white sm:h-80 lg:h-[26rem]">
          {slides.length === 0 ? (
            <HeroSlide
              slide={{
                image: null,
                to: DEFAULT_HERO.ctaUrl,
                title: DEFAULT_HERO.title,
                subtitle: DEFAULT_HERO.subtitle,
                cta: DEFAULT_HERO.ctaLabel,
              }}
              eager
            />
          ) : (
            <Swiper
              modules={[Autoplay, Navigation, Pagination, A11y]}
              className="h-full"
              loop={slides.length > 1}
              autoplay={
                slides.length > 1
                  ? { delay: SLIDE_INTERVAL_MS, disableOnInteraction: false, pauseOnMouseEnter: true }
                  : false
              }
              navigation={slides.length > 1}
              pagination={{ clickable: true }}
              a11y={{ prevSlideMessage: "Bannière précédente", nextSlideMessage: "Bannière suivante" }}
            >
              {slides.map((slide, i) => (
                <SwiperSlide key={slide.key}>
                  <HeroSlide slide={slide} eager={i === 0} />
                </SwiperSlide>
              ))}
            </Swiper>
          )}
        </div>

        <div className="hidden gap-3 lg:grid lg:grid-rows-2">
          <PromoTile
            product={bestDeal ?? withImage[1]}
            label={bestDeal ? `Jusqu'à -${bestDeal.discount_percent}%` : "Sélection"}
            title={bestDeal ? "Bonnes affaires" : "Nos coups de cœur"}
            to={bestDeal ? `/produits/${bestDeal.slug}` : "/catalogue"}
            tone="bg-brand-light"
          />
          <PromoTile
            product={newest}
            label="Nouveau"
            title="Dernières arrivées"
            to={newest ? `/produits/${newest.slug}` : "/catalogue"}
            tone="bg-white"
          />
        </div>
      </div>
    </section>
  );
}

function HeroSlide({ slide, eager }) {
  return (
    <SmartLink to={slide.to} className="group relative block h-full w-full" aria-label={slide.title}>
      {slide.image && (
        <ProductImage
          src={slide.image}
          alt=""
          loading={eager ? "eager" : "lazy"}
          square={false}
          className="absolute inset-0 h-full w-full object-cover opacity-60 transition duration-700 group-hover:scale-[1.02]"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal via-charcoal/70 to-transparent" />
      <div className="relative flex h-full max-w-xl flex-col justify-center px-6 sm:px-12">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">{DEFAULT_HERO.eyebrow}</p>
        <h1 className="mt-2 line-clamp-2 text-2xl font-bold leading-tight sm:text-4xl lg:text-5xl">
          {slide.title}
        </h1>
        {slide.subtitle && (
          <p className="mt-3 line-clamp-2 text-sm text-white/80 sm:text-lg">{slide.subtitle}</p>
        )}
        <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition group-hover:bg-brand-medium">
          {slide.cta}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m0 0-6-6m6 6-6 6" />
          </svg>
        </span>
      </div>
    </SmartLink>
  );
}

function PromoTile({ product, label, title, to, tone }) {
  return (
    <Link
      to={to}
      className={`group relative flex overflow-hidden rounded-2xl ${tone} p-4 transition hover:shadow-md`}
    >
      <div className="relative z-10 flex max-w-[55%] flex-col">
        <span className="w-fit rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">{label}</span>
        <h2 className="mt-2 text-lg font-bold leading-tight text-ink">{title}</h2>
        {product && <p className="mt-1 line-clamp-2 text-xs text-muted">{product.name}</p>}
        <span className="mt-auto text-sm font-semibold text-brand-dark group-hover:underline">Voir →</span>
      </div>
      {product?.image && (
        <ProductImage
          src={product.image}
          alt=""
          loading="eager"
          square={false}
          className="absolute -right-2 bottom-0 h-full w-1/2 object-contain transition duration-300 group-hover:scale-105"
        />
      )}
    </Link>
  );
}

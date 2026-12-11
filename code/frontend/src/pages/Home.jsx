import { useEffect, useState } from "react";
import { Link } from "react-router";
import { domAnimation, LazyMotion, MotionConfig } from "framer-motion";
import { fetchCategories, fetchProducts } from "../api/products.js";
import ProductCard from "../components/ProductCard.jsx";
import Seo from "../components/Seo.jsx";
import { useSiteConfig } from "../context/useSiteConfig.js";
import ProductImage from "../components/ProductImage.jsx";
import HeroSection from "../components/HeroSection.jsx";
import ProductRail from "../components/home/ProductRail.jsx";
import Reveal from "../components/home/Reveal.jsx";
import SectionHeader from "../components/home/SectionHeader.jsx";

// Ordre par défaut appliqué quand l'API /site-config/ n'a rien renvoyé.
const DEFAULT_SECTION_ORDER = ["deals", "categories", "featured", "new_arrivals"];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [categories, setCategories] = useState([]);
  const { orderedSections } = useSiteConfig();

  useEffect(() => {
    let ignore = false;

    fetchProducts()
      .then((data) => !ignore && setProducts(data.results ?? data))
      .catch(() => !ignore && setProducts([]));
    fetchProducts({ ordering: "-created_at" })
      .then((data) => !ignore && setNewArrivals((data.results ?? data).slice(0, 12)))
      .catch(() => !ignore && setNewArrivals([]));
    fetchCategories()
      .then((data) => !ignore && setCategories(data.results ?? data))
      .catch(() => !ignore && setCategories([]));

    return () => {
      ignore = true;
    };
  }, []);

  // Sections configurables depuis l'admin Apparence (ordre + activation).
  // Si l'API a renvoyé des sections -> on ne garde que celles activées, déjà triées.
  // Sinon (config indispo / échec) -> ordre par défaut, tout affiché.
  const sectionTypes = orderedSections
    ? orderedSections.filter((section) => section.enabled).map((section) => section.type)
    : DEFAULT_SECTION_ORDER;

  const deals = products
    .filter((product) => product.discount_percent > 0)
    .sort((a, b) => b.discount_percent - a.discount_percent);

  const renderSection = (type) => {
    switch (type) {
      case "trust":
        // La barre de confiance est globale (cf. components/TrustBar.jsx).
        return null;
      case "categories":
        return <CategoriesSection key="categories" categories={categories} products={products} />;
      case "featured":
        return <FeaturedSection key="featured" products={products.slice(0, 10)} />;
      case "deals":
        return <DealsSection key="deals" products={deals} />;
      case "new_arrivals":
        return <NewArrivalsSection key="new_arrivals" products={newArrivals} />;
      default:
        return null;
    }
  };

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="bg-surface-muted pb-10">
          <Seo path="/" />
          <HeroSection products={products} />
          <div className="mx-auto mt-4 max-w-7xl space-y-4 px-4">
            {sectionTypes.map((type) => renderSection(type))}
          </div>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}

// --- Sections ---------------------------------------------------------------

function Panel({ children, className = "" }) {
  return <Reveal className={`rounded-2xl bg-white p-4 sm:p-6 ${className}`}>{children}</Reveal>;
}

// Compte à rebours jusqu'à minuit (renouvellement quotidien des bonnes affaires).
function useCountdownToMidnight() {
  const compute = () => {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    return Math.max(0, Math.floor((midnight - now) / 1000));
  };
  const [seconds, setSeconds] = useState(compute);

  useEffect(() => {
    const timer = window.setInterval(() => setSeconds(compute()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const pad = (n) => String(n).padStart(2, "0");
  return [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60].map(pad);
}

function Countdown() {
  const [h, m, s] = useCountdownToMidnight();
  return (
    <div className="flex items-center gap-1 text-sm font-bold" aria-label={`Se termine dans ${h}h ${m}min`}>
      <span className="text-xs font-medium text-muted">Fin dans</span>
      {[h, m, s].map((value, i) => (
        <span key={i} className="flex items-center gap-1">
          <span className="rounded-md bg-charcoal px-1.5 py-0.5 tabular-nums text-white">{value}</span>
          {i < 2 && <span className="text-charcoal">:</span>}
        </span>
      ))}
    </div>
  );
}

function DealsSection({ products }) {
  if (products.length === 0) return null;
  return (
    <Panel className="bg-gradient-to-br from-red-50 to-white">
      <SectionHeader title="⚡ Bonnes affaires" to="/catalogue">
        <Countdown />
      </SectionHeader>
      <ProductRail products={products} />
    </Panel>
  );
}

function CategoriesSection({ categories, products }) {
  // Produits avec image, regroupés par catégorie.
  const productsByCategory = {};
  products.forEach((product) => {
    const slug = product.category?.slug;
    if (!slug || !product.image) return;
    (productsByCategory[slug] ??= []).push(product);
  });

  // On n'affiche que les catégories ayant effectivement des produits disponibles.
  const visibleCategories = categories.filter(
    (category) => (productsByCategory[category.slug]?.length ?? 0) > 0
  );

  if (visibleCategories.length === 0) return null;

  return (
    <>
      <Panel>
        <SectionHeader title="Catégories" />
        <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1 sm:grid sm:grid-cols-4 sm:overflow-visible lg:grid-cols-8">
          {visibleCategories.map((category) => (
            <Link
              key={category.id}
              to={`/catalogue?category=${category.slug}`}
              className="group flex w-20 shrink-0 flex-col items-center gap-2 text-center sm:w-auto"
            >
              <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-surface-muted ring-2 ring-transparent transition group-hover:ring-brand">
                <ProductImage
                  src={productsByCategory[category.slug][0].image}
                  alt=""
                  loading="lazy"
                  square={false}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                />
              </span>
              <span className="line-clamp-2 text-xs font-semibold text-ink group-hover:text-brand-dark">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </Panel>

      <Reveal className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visibleCategories.slice(0, 6).map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            products={productsByCategory[category.slug]}
          />
        ))}
      </Reveal>
    </>
  );
}

function CategoryCard({ category, products }) {
  // Vignette : nom de la catégorie + mosaïque des 4 premiers produits.
  const preview = products.slice(0, 4);
  return (
    <div className="rounded-2xl bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-base font-bold text-ink">{category.name}</h3>
        <Link
          to={`/catalogue?category=${category.slug}`}
          className="text-xs font-semibold text-brand-dark hover:underline"
        >
          Voir plus
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {preview.map((product) => (
          <Link
            key={product.id}
            to={`/produits/${product.slug}`}
            className="group overflow-hidden rounded-xl bg-surface-muted"
          >
            <ProductImage
              src={product.image}
              alt={product.name}
              loading="lazy"
              width={400}
              className="aspect-square w-full transition duration-300 group-hover:scale-105"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}

function FeaturedSection({ products }) {
  if (products.length === 0) return null;
  return (
    <Panel>
      <SectionHeader title="Top produits" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </Panel>
  );
}

function NewArrivalsSection({ products }) {
  if (products.length === 0) return null;
  return (
    <Panel>
      <SectionHeader title="Nouveautés" to="/catalogue?sort=-created_at" />
      <ProductRail products={products} />
    </Panel>
  );
}

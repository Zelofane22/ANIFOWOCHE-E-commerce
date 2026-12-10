import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { fetchCategories } from "../api/products.js";
import {
  createSellerCoupon,
  createSellerPromotion,
  deleteSellerCoupon,
  deleteSellerPromotion,
  getSellerCoupons,
  getSellerPromotions,
  getSellerProducts,
  getSellerProfile,
  updateSellerCoupon,
  updateSellerPromotion,
} from "../api/seller.js";
import SellerShell from "../components/seller/SellerShell.jsx";
import { useAuth } from "../context/useAuth.js";
import { extractErrorMessage } from "../utils/apiError.js";
import { formatXof } from "../utils/format.js";

const inputClass =
  "mt-1 w-full rounded-lg border border-black/15 px-3 py-2.5 text-sm focus:border-brand focus:outline-none";
const buttonClass =
  "inline-flex min-h-10 items-center justify-center rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-dark disabled:opacity-50";

function localDateTime(value) {
  const date = value ? new Date(value) : new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

const promotionFormDefaults = {
  name: "",
  discount_percent: "10",
  products: [],
  categories: [],
  starts_at: localDateTime(),
  ends_at: localDateTime(Date.now() + 7 * 24 * 60 * 60 * 1000),
  is_active: true,
};

const couponFormDefaults = {
  code: "",
  discount_percent: "10",
  max_uses: "100",
  expires_at: "",
  is_active: true,
};

function dateLabel(value) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getResults(data) {
  return data.results ?? data;
}

export default function SellerPromotions() {
  const navigate = useNavigate();
  const { loading: authLoading, isAuthenticated } = useAuth();
  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingPromotionId, setEditingPromotionId] = useState(null);
  const [editingCouponId, setEditingCouponId] = useState(null);
  const [promotionForm, setPromotionForm] = useState(promotionFormDefaults);
  const [couponForm, setCouponForm] = useState(couponFormDefaults);

  useEffect(() => {
    if (authLoading) return undefined;
    if (!isAuthenticated) {
      navigate("/login", { replace: true });
      return undefined;
    }

    let active = true;
    (async () => {
      try {
        const profile = await getSellerProfile();
        if (!active) return;
        setSeller(profile);
        if (profile.limits?.features?.promotions) {
          const [promotionData, couponData, productData, categoryData] =
            await Promise.all([
              getSellerPromotions(),
              getSellerCoupons(),
              getSellerProducts(),
              fetchCategories(),
            ]);
          if (!active) return;
          setPromotions(promotionData.results);
          setCoupons(couponData.results);
          setProducts(productData.results.filter((product) => product.is_active));
          setCategories(getResults(categoryData));
        }
      } catch (loadError) {
        if (!active) return;
        if (loadError?.response?.status === 404) {
          navigate("/register", { replace: true });
        } else {
          setError(extractErrorMessage(loadError));
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated, navigate]);

  const featureAllowed = seller?.limits?.features?.promotions === true;

  const resetPromotionForm = () => {
    setPromotionForm({ ...promotionFormDefaults, products: [], categories: [] });
    setEditingPromotionId(null);
  };

  const resetCouponForm = () => {
    setCouponForm({ ...couponFormDefaults });
    setEditingCouponId(null);
  };

  const savePromotion = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      ...promotionForm,
      discount_percent: Number(promotionForm.discount_percent),
      products: promotionForm.products.map(Number),
      categories: promotionForm.categories.map(Number),
    };
    try {
      const saved = editingPromotionId
        ? await updateSellerPromotion(editingPromotionId, payload)
        : await createSellerPromotion(payload);
      setPromotions((current) =>
        editingPromotionId
          ? current.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...current]
      );
      resetPromotionForm();
      setNotice("Promotion enregistrée.");
    } catch (saveError) {
      setError(extractErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  const saveCoupon = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      ...couponForm,
      code: couponForm.code.trim().toUpperCase(),
      discount_percent: Number(couponForm.discount_percent),
      max_uses: Number(couponForm.max_uses),
      expires_at: couponForm.expires_at || null,
    };
    try {
      const saved = editingCouponId
        ? await updateSellerCoupon(editingCouponId, payload)
        : await createSellerCoupon(payload);
      setCoupons((current) =>
        editingCouponId
          ? current.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...current]
      );
      resetCouponForm();
      setNotice("Code promo enregistré.");
    } catch (saveError) {
      setError(extractErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  const editPromotion = (promotion) => {
    setEditingPromotionId(promotion.id);
    setPromotionForm({
      name: promotion.name,
      discount_percent: String(promotion.discount_percent),
      products: promotion.products.map(String),
      categories: promotion.categories.map(String),
      starts_at: localDateTime(promotion.starts_at),
      ends_at: localDateTime(promotion.ends_at),
      is_active: promotion.is_active,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const editCoupon = (coupon) => {
    setEditingCouponId(coupon.id);
    setCouponForm({
      code: coupon.code,
      discount_percent: String(coupon.discount_percent),
      max_uses: String(coupon.max_uses),
      expires_at: coupon.expires_at ? localDateTime(coupon.expires_at) : "",
      is_active: coupon.is_active,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const removePromotion = async (promotion) => {
    if (!window.confirm(`Supprimer la promotion « ${promotion.name} » ?`)) return;
    try {
      await deleteSellerPromotion(promotion.id);
      setPromotions((current) => current.filter((item) => item.id !== promotion.id));
      setNotice("Promotion supprimée.");
    } catch (deleteError) {
      setError(extractErrorMessage(deleteError));
    }
  };

  const removeCoupon = async (coupon) => {
    if (!window.confirm(`Supprimer le code « ${coupon.code} » ?`)) return;
    try {
      await deleteSellerCoupon(coupon.id);
      setCoupons((current) => current.filter((item) => item.id !== coupon.id));
      setNotice("Code promo supprimé.");
    } catch (deleteError) {
      setError(extractErrorMessage(deleteError));
    }
  };

  const header = {
    title: "Promotions",
    subtitle: "Gérez les réductions produits et les codes promo de votre boutique.",
  };

  return (
    <SellerShell seller={seller} header={header}>
      <div className="space-y-6 p-4 lg:p-8">
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
            {notice}
          </p>
        )}

        {loading ? (
          <p className="py-12 text-center text-sm text-muted">Chargement…</p>
        ) : !featureAllowed ? (
          <section className="rounded-2xl border border-black/[0.07] bg-white p-6 text-center shadow-sm">
            <h2 className="text-lg font-bold text-ink">Fonctionnalité Business</h2>
            <p className="mt-2 text-sm text-muted">
              La gestion des promotions et des codes promo est réservée au plan Business.
            </p>
            <Link to="/plan" className={`${buttonClass} mt-5`}>
              Découvrir le plan Business
            </Link>
          </section>
        ) : (
          <>
            <section className="grid gap-6 xl:grid-cols-2">
              <form onSubmit={savePromotion} className="space-y-4 rounded-2xl border border-black/[0.07] bg-white p-5 shadow-sm">
                <div>
                  <h2 className="text-lg font-bold text-ink">
                    {editingPromotionId ? "Modifier la promotion" : "Créer une promotion"}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    Réduction automatique affichée sur vos produits pendant une période définie.
                  </p>
                </div>
                <label className="block text-sm font-semibold text-ink">
                  Nom
                  <input required maxLength={150} className={inputClass} value={promotionForm.name} onChange={(event) => setPromotionForm({ ...promotionForm, name: event.target.value })} />
                </label>
                <label className="block text-sm font-semibold text-ink">
                  Réduction (%)
                  <input required type="number" min="1" max="100" className={inputClass} value={promotionForm.discount_percent} onChange={(event) => setPromotionForm({ ...promotionForm, discount_percent: event.target.value })} />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm font-semibold text-ink">
                    Début
                    <input required type="datetime-local" className={inputClass} value={promotionForm.starts_at} onChange={(event) => setPromotionForm({ ...promotionForm, starts_at: event.target.value })} />
                  </label>
                  <label className="block text-sm font-semibold text-ink">
                    Fin
                    <input required type="datetime-local" className={inputClass} value={promotionForm.ends_at} onChange={(event) => setPromotionForm({ ...promotionForm, ends_at: event.target.value })} />
                  </label>
                </div>
                <fieldset>
                  <legend className="text-sm font-semibold text-ink">Produits ciblés</legend>
                  <div className="mt-2 max-h-36 space-y-2 overflow-y-auto rounded-lg border border-black/10 p-3">
                    {products.length ? products.map((product) => (
                      <label key={product.id} className="flex items-center gap-2 text-sm text-ink">
                        <input
                          type="checkbox"
                          checked={promotionForm.products.includes(String(product.id))}
                          onChange={(event) => setPromotionForm({
                            ...promotionForm,
                            products: event.target.checked
                              ? [...promotionForm.products, String(product.id)]
                              : promotionForm.products.filter((id) => id !== String(product.id)),
                          })}
                        />
                        <span className="min-w-0 flex-1 truncate">{product.name}</span>
                        <span className="text-xs text-muted">{formatXof(product.price_xof)}</span>
                      </label>
                    )) : <p className="text-xs text-muted">Aucun produit actif.</p>}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="text-sm font-semibold text-ink">Catégories ciblées (facultatif)</legend>
                  <div className="mt-2 grid max-h-32 gap-2 overflow-y-auto rounded-lg border border-black/10 p-3 sm:grid-cols-2">
                    {categories.map((category) => (
                      <label key={category.id} className="flex items-center gap-2 text-sm text-ink">
                        <input
                          type="checkbox"
                          checked={promotionForm.categories.includes(String(category.id))}
                          onChange={(event) => setPromotionForm({
                            ...promotionForm,
                            categories: event.target.checked
                              ? [...promotionForm.categories, String(category.id)]
                              : promotionForm.categories.filter((id) => id !== String(category.id)),
                          })}
                        />
                        <span>{category.name}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className="flex items-center gap-2 text-sm font-medium text-ink">
                  <input type="checkbox" checked={promotionForm.is_active} onChange={(event) => setPromotionForm({ ...promotionForm, is_active: event.target.checked })} />
                  Activer la promotion
                </label>
                <div className="flex flex-wrap gap-2">
                  <button type="submit" className={buttonClass} disabled={saving}>
                    {saving ? "Enregistrement…" : editingPromotionId ? "Enregistrer" : "Créer la promotion"}
                  </button>
                  {editingPromotionId && (
                    <button type="button" className="rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold" onClick={resetPromotionForm}>
                      Annuler
                    </button>
                  )}
                </div>
              </form>

              <form onSubmit={saveCoupon} className="space-y-4 rounded-2xl border border-black/[0.07] bg-white p-5 shadow-sm">
                <div>
                  <h2 className="text-lg font-bold text-ink">
                    {editingCouponId ? "Modifier le code promo" : "Créer un code promo"}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    Le code s’applique uniquement aux produits de votre boutique dans le panier.
                  </p>
                </div>
                <label className="block text-sm font-semibold text-ink">
                  Code
                  <input required maxLength={30} className={`${inputClass} uppercase`} value={couponForm.code} onChange={(event) => setCouponForm({ ...couponForm, code: event.target.value.toUpperCase() })} />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm font-semibold text-ink">
                    Réduction (%)
                    <input required type="number" min="1" max="100" className={inputClass} value={couponForm.discount_percent} onChange={(event) => setCouponForm({ ...couponForm, discount_percent: event.target.value })} />
                  </label>
                  <label className="block text-sm font-semibold text-ink">
                    Nombre maximal d’utilisations
                    <input required type="number" min="1" className={inputClass} value={couponForm.max_uses} onChange={(event) => setCouponForm({ ...couponForm, max_uses: event.target.value })} />
                  </label>
                </div>
                <label className="block text-sm font-semibold text-ink">
                  Expiration (facultatif)
                  <input type="datetime-local" className={inputClass} value={couponForm.expires_at} onChange={(event) => setCouponForm({ ...couponForm, expires_at: event.target.value })} />
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-ink">
                  <input type="checkbox" checked={couponForm.is_active} onChange={(event) => setCouponForm({ ...couponForm, is_active: event.target.checked })} />
                  Activer le code
                </label>
                <div className="flex flex-wrap gap-2">
                  <button type="submit" className={buttonClass} disabled={saving}>
                    {saving ? "Enregistrement…" : editingCouponId ? "Enregistrer" : "Créer le code"}
                  </button>
                  {editingCouponId && (
                    <button type="button" className="rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold" onClick={resetCouponForm}>
                      Annuler
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="grid gap-6 xl:grid-cols-2">
              <div className="space-y-3">
                <h2 className="text-lg font-bold text-ink">Promotions ({promotions.length})</h2>
                {promotions.length ? promotions.map((promotion) => (
                  <article key={promotion.id} className="rounded-xl border border-black/[0.07] bg-white p-4 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-ink">{promotion.name} · −{promotion.discount_percent}%</h3>
                        <p className="mt-1 text-xs text-muted">{dateLabel(promotion.starts_at)} — {dateLabel(promotion.ends_at)}</p>
                        <p className="mt-1 text-xs text-muted">{promotion.products.length} produit(s), {promotion.categories.length} catégorie(s)</p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${promotion.is_active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                        {promotion.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button type="button" className="rounded-lg border border-black/15 px-3 py-2 text-xs font-semibold" onClick={() => editPromotion(promotion)}>Modifier</button>
                      <button type="button" className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700" onClick={() => removePromotion(promotion)}>Supprimer</button>
                    </div>
                  </article>
                )) : <p className="rounded-xl bg-white p-4 text-sm text-muted">Aucune promotion pour le moment.</p>}
              </div>
              <div className="space-y-3">
                <h2 className="text-lg font-bold text-ink">Codes promo ({coupons.length})</h2>
                {coupons.length ? coupons.map((coupon) => (
                  <article key={coupon.id} className="rounded-xl border border-black/[0.07] bg-white p-4 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-ink">{coupon.code} · −{coupon.discount_percent}%</h3>
                        <p className="mt-1 text-xs text-muted">{coupon.used_count}/{coupon.max_uses} utilisations{coupon.expires_at ? ` · expire ${dateLabel(coupon.expires_at)}` : ""}</p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${coupon.is_active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                        {coupon.is_active ? "Actif" : "Inactif"}
                      </span>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button type="button" className="rounded-lg border border-black/15 px-3 py-2 text-xs font-semibold" onClick={() => editCoupon(coupon)}>Modifier</button>
                      <button type="button" className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700" onClick={() => removeCoupon(coupon)}>Supprimer</button>
                    </div>
                  </article>
                )) : <p className="rounded-xl bg-white p-4 text-sm text-muted">Aucun code promo pour le moment.</p>}
              </div>
            </section>
          </>
        )}
      </div>
    </SellerShell>
  );
}

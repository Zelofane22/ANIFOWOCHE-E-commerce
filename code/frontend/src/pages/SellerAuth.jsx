import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { requestPasswordReset } from "../api/auth.js";
import { getSellerProfile } from "../api/seller.js";
import { ArrowRightIcon, ChevronLeftIcon, CheckIcon } from "../components/icons.jsx";
import { Field, FormAlert, PasswordInput, SubmitButton, inputClass } from "../components/seller/auth/AuthFields.jsx";
import LegalConsentFields from "../components/legal/LegalConsentFields.jsx";
import ShopLinkPreview from "../components/seller/auth/ShopLinkPreview.jsx";
import { useSlugAvailability } from "../components/seller/auth/useSlugAvailability.js";
import { useAuth } from "../context/useAuth.js";
import { extractErrorMessage } from "../utils/apiError.js";

const emptyLoginForm = { username: "", password: "" };
const emptyRegisterForm = {
  shop_name: "",
  shop_slug: "",
  display_name: "",
  phone: "",
  city: "",
  shop_description: "",
  username: "",
  email: "",
  password: "",
  password2: "",
  accept_terms: false,
};

// Champs de chaque étape d'inscription : une erreur API renvoie à la bonne étape.
const SHOP_STEP_FIELDS = ["shop_name", "shop_slug", "display_name", "phone", "city", "shop_description"];
const ACCOUNT_STEP_FIELDS = ["username", "email", "password", "password2"];

const toSlug = (value) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);

// Variante tolérante pendant la saisie : garde le tiret final pour pouvoir
// taper « mode-elite » (le slug envoyé est normalisé par toSlug).
const toSlugDraft = (value) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-/, "")
    .slice(0, 60);

// Les vitrines sont servies sur le domaine principal (sans le préfixe « seller. »).
const shopHost = typeof window === "undefined" ? "anifowoche.com" : window.location.hostname.replace(/^seller\./, "");

/** Sépare les erreurs DRF par champ ; le reste devient un message global. */
function splitApiErrors(err) {
  const data = err?.response?.data;
  if (!data || typeof data !== "object" || Array.isArray(data) || data.detail) {
    return { fields: {}, global: extractErrorMessage(err) };
  }
  const fields = {};
  const known = [...SHOP_STEP_FIELDS, ...ACCOUNT_STEP_FIELDS];
  let global = null;
  for (const [key, value] of Object.entries(data)) {
    const message = Array.isArray(value) ? String(value[0]) : String(value);
    if (known.includes(key)) fields[key] = message;
    else global = global ?? message;
  }
  return { fields, global };
}

function SlugStatus({ status }) {
  if (status === "checking") return <p className="mt-1.5 text-xs text-muted">Vérification du lien…</p>;
  if (status === "available")
    return (
      <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-success">
        <CheckIcon size={14} /> Ce lien est libre
      </p>
    );
  if (status === "taken")
    return (
      <p className="mt-1.5 text-sm text-error-dark">
        Ce lien est déjà pris. Ajoutez par exemple votre ville ou votre quartier.
      </p>
    );
  return null;
}

function StepIndicator({ step }) {
  const label = step === 1 ? "Votre boutique" : "Votre compte";
  return (
    <div className="mb-6">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
        Étape {step} sur 2 · <span className="text-ink">{label}</span>
      </p>
      <div className="mt-2 grid grid-cols-2 gap-1.5" aria-hidden="true">
        <span className="h-1 rounded-full bg-brand" />
        <span className={`h-1 rounded-full ${step === 2 ? "bg-brand" : "bg-black/10"}`} />
      </div>
    </div>
  );
}

function LoginPanel() {
  const navigate = useNavigate();
  const { login, logout } = useAuth();
  const [view, setView] = useState("login");
  const [form, setForm] = useState(emptyLoginForm);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(null);
  const [error, setError] = useState(null);
  const [noSellerSpace, setNoSellerSpace] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError(null);
    setNoSellerSpace(false);
    setSubmitting(true);
    try {
      await login(form);
      await getSellerProfile();
      navigate("/dashboard", { replace: true });
    } catch (err) {
      logout();
      if (err?.response?.status === 404) setNoSellerSpace(true);
      else if (err?.response?.status === 401) setError("Identifiant ou mot de passe incorrect.");
      else setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (event) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const data = await requestPasswordReset(resetEmail);
      setResetSent(data?.detail || "Si un compte utilise cette adresse, un email vient de vous être envoyé.");
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const showView = (next) => {
    setView(next);
    setError(null);
    setResetSent(null);
  };

  if (view === "forgot") {
    return (
      <>
        <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-ink">Mot de passe oublié</h1>
        <p className="mt-2 text-[15px] leading-6 text-muted">
          Saisissez l'email de votre compte. Vous recevrez un lien pour choisir un nouveau mot de passe.
        </p>
        {resetSent ? (
          <div className="mt-8 grid gap-5">
            <p role="status" className="rounded-lg border border-success/25 bg-green-50 px-3.5 py-3 text-sm text-ink">
              {resetSent}
            </p>
            <button type="button" onClick={() => showView("login")} className="text-sm font-semibold text-brand-dark hover:underline">
              Retour à la connexion
            </button>
          </div>
        ) : (
          <form onSubmit={handleReset} className="mt-8 grid gap-5">
            <FormAlert>{error}</FormAlert>
            <Field label="Email">
              {(a11y) => (
                <input
                  {...a11y}
                  className={inputClass}
                  type="email"
                  autoComplete="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                />
              )}
            </Field>
            <SubmitButton busy={submitting} busyLabel="Envoi…">
              Envoyer le lien
            </SubmitButton>
            <button type="button" onClick={() => showView("login")} className="text-sm font-semibold text-muted hover:text-ink">
              Retour à la connexion
            </button>
          </form>
        )}
      </>
    );
  }

  return (
    <>
      <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-ink">Connexion à votre espace vendeur</h1>
      <p className="mt-2 text-[15px] text-muted">
        Pas encore de boutique ?{" "}
        <Link to="/register" replace className="font-semibold text-brand-dark hover:underline">
          Créer ma boutique
        </Link>
      </p>

      <form onSubmit={handleLogin} className="mt-8 grid gap-5">
        <FormAlert>{error}</FormAlert>
        {noSellerSpace && (
          <div role="alert" className="rounded-lg border border-brand/40 bg-brand-pale px-3.5 py-3 text-sm text-ink">
            Ce compte existe, mais il n'a pas encore d'espace vendeur.{" "}
            <Link to="/register" replace className="font-semibold text-brand-dark hover:underline">
              Créer une boutique
            </Link>
          </div>
        )}
        <Field label="Email, téléphone ou nom d'utilisateur">
          {(a11y) => (
            <input
              {...a11y}
              className={inputClass}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
          )}
        </Field>
        <div>
          <Field label="Mot de passe">
            {(a11y) => (
              <PasswordInput
                {...a11y}
                autoComplete="current-password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            )}
          </Field>
          <button
            type="button"
            onClick={() => showView("forgot")}
            className="mt-2 text-sm font-semibold text-brand-dark hover:underline"
          >
            Mot de passe oublié ?
          </button>
        </div>
        <SubmitButton busy={submitting} busyLabel="Connexion…">
          Me connecter <ArrowRightIcon size={16} />
        </SubmitButton>
      </form>
    </>
  );
}

function RegisterPanel({ form, setForm, slug }) {
  const navigate = useNavigate();
  const { registerSeller } = useAuth();
  const [step, setStep] = useState(1);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const slugStatus = useSlugAvailability(slug);

  const update = (key) => (event) => {
    const value = key === "shop_slug" ? toSlugDraft(event.target.value) : event.target.value;
    setForm({ ...form, [key]: value });
    if (fieldErrors[key]) setFieldErrors({ ...fieldErrors, [key]: undefined });
  };

  const handleShopStep = (event) => {
    event.preventDefault();
    if (slugStatus === "taken") return;
    setError(null);
    setStep(2);
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setError(null);
    if (form.password !== form.password2) {
      setFieldErrors({ ...fieldErrors, password2: "Les deux mots de passe ne correspondent pas." });
      return;
    }
    setSubmitting(true);
    try {
      await registerSeller({ ...form, shop_slug: slug });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const { fields, global } = splitApiErrors(err);
      setFieldErrors(fields);
      setError(global);
      if (SHOP_STEP_FIELDS.some((key) => fields[key])) setStep(1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-ink">Créer ma boutique</h1>
      <p className="mt-2 text-[15px] text-muted">
        Déjà inscrit ?{" "}
        <Link to="/login" replace className="font-semibold text-brand-dark hover:underline">
          Me connecter
        </Link>
      </p>

      <div className="mt-8">
        <StepIndicator step={step} />

        {step === 1 ? (
          <form onSubmit={handleShopStep} className="grid gap-5">
            <FormAlert>{error}</FormAlert>
            <Field label="Nom de la boutique" error={fieldErrors.shop_name}>
              {(a11y) => (
                <input {...a11y} className={inputClass} required maxLength={150} value={form.shop_name} onChange={update("shop_name")} />
              )}
            </Field>
            <div>
              <Field label="Lien de la boutique" error={fieldErrors.shop_slug}>
                {(a11y) => (
                  <div
                    className={`flex overflow-hidden rounded-lg border bg-white transition focus-within:border-brand-dark focus-within:ring-2 focus-within:ring-brand/25 ${
                      slugStatus === "taken" || fieldErrors.shop_slug ? "border-error" : "border-black/15"
                    }`}
                  >
                    <span className="flex shrink-0 items-center border-r border-black/10 bg-surface-muted px-3 text-sm text-muted">
                      <span className="hidden sm:inline">{shopHost}</span>/sellers/
                    </span>
                    <input
                      {...a11y}
                      aria-invalid={slugStatus === "taken" || a11y["aria-invalid"] ? true : undefined}
                      className="w-full min-w-0 bg-white px-3 py-3 text-[15px] text-ink outline-none placeholder:text-gray-400"
                      placeholder="nom-de-votre-boutique"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={form.shop_slug || slug}
                      onChange={update("shop_slug")}
                    />
                  </div>
                )}
              </Field>
              {!fieldErrors.shop_slug && <SlugStatus status={slugStatus} />}
            </div>
            <Field label="Votre nom" hint="Le nom du ou de la responsable, visible dans votre espace." error={fieldErrors.display_name}>
              {(a11y) => (
                <input
                  {...a11y}
                  className={inputClass}
                  autoComplete="name"
                  required
                  maxLength={150}
                  value={form.display_name}
                  onChange={update("display_name")}
                />
              )}
            </Field>
            <Field
              label="Numéro WhatsApp"
              hint="Format +229 01 XX XX XX XX. Vos clients vous écriront sur ce numéro."
              error={fieldErrors.phone}
            >
              {(a11y) => (
                <input
                  {...a11y}
                  className={inputClass}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+229 01 00 00 00 00"
                  required
                  value={form.phone}
                  onChange={update("phone")}
                />
              )}
            </Field>
            <Field label="Ville" optional error={fieldErrors.city}>
              {(a11y) => (
                <input
                  {...a11y}
                  className={inputClass}
                  autoComplete="address-level2"
                  placeholder="Cotonou"
                  maxLength={100}
                  value={form.city}
                  onChange={update("city")}
                />
              )}
            </Field>
            <Field label="Ce que vous vendez" optional hint="Une phrase, affichée sur votre vitrine." error={fieldErrors.shop_description}>
              {(a11y) => (
                <textarea
                  {...a11y}
                  className={`${inputClass} min-h-20 resize-y`}
                  placeholder="Pagnes wax, robes sur mesure et accessoires."
                  value={form.shop_description}
                  onChange={update("shop_description")}
                />
              )}
            </Field>
            <SubmitButton busy={false}>
              Continuer <ArrowRightIcon size={16} />
            </SubmitButton>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="grid gap-5">
            <FormAlert>{error}</FormAlert>
            <Field
              label="Nom d'utilisateur"
              hint="Pour vous connecter. Votre email ou votre téléphone fonctionneront aussi."
              error={fieldErrors.username}
            >
              {(a11y) => (
                <input
                  {...a11y}
                  className={inputClass}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={form.username}
                  onChange={update("username")}
                />
              )}
            </Field>
            <Field label="Email" optional hint="Recommandé : sert à récupérer votre mot de passe." error={fieldErrors.email}>
              {(a11y) => (
                <input {...a11y} className={inputClass} type="email" autoComplete="email" value={form.email} onChange={update("email")} />
              )}
            </Field>
            <Field label="Mot de passe" hint="8 caractères minimum, pas uniquement des chiffres." error={fieldErrors.password}>
              {(a11y) => (
                <PasswordInput {...a11y} autoComplete="new-password" required minLength={8} value={form.password} onChange={update("password")} />
              )}
            </Field>
            <Field label="Confirmer le mot de passe" error={fieldErrors.password2}>
              {(a11y) => (
                <PasswordInput {...a11y} autoComplete="new-password" required value={form.password2} onChange={update("password2")} />
              )}
            </Field>
            <LegalConsentFields
              idPrefix="seller-register"
              acceptTerms={form.accept_terms}
              onAcceptTermsChange={(checked) => setForm({ ...form, accept_terms: checked })}
            />
            <div className="grid grid-cols-[auto_1fr] gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex min-h-12 items-center gap-1 rounded-lg border border-black/15 px-4 text-[15px] font-semibold text-ink transition hover:border-black/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dark"
              >
                <ChevronLeftIcon size={16} /> Retour
              </button>
              <SubmitButton busy={submitting} busyLabel="Création…">
                Créer ma boutique
              </SubmitButton>
            </div>
          </form>
        )}
      </div>
    </>
  );
}

export default function SellerAuth() {
  const location = useLocation();
  const isRegister = location.pathname.endsWith("/register");
  // L'état d'inscription vit ici pour alimenter l'aperçu WhatsApp en direct.
  const [registerForm, setRegisterForm] = useState(emptyRegisterForm);
  const slug = useMemo(
    () => toSlug(registerForm.shop_slug || registerForm.shop_name),
    [registerForm.shop_slug, registerForm.shop_name],
  );

  const preview = isRegister
    ? {
        shopName: registerForm.shop_name,
        city: registerForm.city,
        description: registerForm.shop_description,
        url: `${shopHost}/sellers/${slug || "votre-boutique"}`,
      }
    : {
        shopName: "Afi Wax",
        city: "Cotonou",
        description: "Pagnes wax et robes sur mesure.",
        url: `${shopHost}/sellers/afi-wax`,
        customerMessage: "Bonjour ! La robe Ankara est dispo en taille M ? Je la prends 🙏",
      };

  return (
    <div className="min-h-screen bg-white text-ink lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="relative hidden overflow-hidden bg-charcoal lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-brand/20 via-transparent to-transparent" />
        <div className="relative flex flex-1 flex-col px-10 py-10 xl:px-14">
          <Link to="/" className="inline-flex items-center gap-2 self-start rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">
            <img src="/anifowoche-logo-seller.png" alt="" className="h-8 w-8 rounded-md object-contain" />
            <span className="text-lg font-extrabold tracking-tight text-white">
              Espace <span className="text-brand">vendeur</span>
            </span>
          </Link>

          <div className="my-auto py-12">
            <h2 className="max-w-md text-[34px] font-extrabold leading-[1.15] tracking-tight text-white">
              {isRegister ? "Voici le lien que vos clients recevront." : "Votre boutique tient dans un lien."}
            </h2>
            <p className="mt-4 max-w-sm text-[15px] leading-6 text-white/65">
              {isRegister
                ? "L'aperçu se remplit au fur et à mesure que vous complétez le formulaire."
                : "Partagez-le sur WhatsApp : vos clients voient vos produits et vous écrivent pour commander."}
            </p>
            <div className="mt-10">
              <ShopLinkPreview {...preview} />
            </div>
          </div>

          <p className="text-xs text-white/40">Une plateforme ANIFOWOCHE · Cotonou, Bénin</p>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col bg-white">
        <header className="flex items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" className="inline-flex items-center gap-2 rounded-md lg:invisible focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-dark">
            <img src="/anifowoche-logo-seller.png" alt="" className="h-7 w-7 rounded-md object-contain" />
            <span className="text-base font-extrabold tracking-tight">
              Espace <span className="text-brand-dark">vendeur</span>
            </span>
          </Link>
          <Link to="/" className="inline-flex items-center gap-1 text-sm font-semibold text-muted transition hover:text-ink">
            <ChevronLeftIcon size={16} /> Retour au site
          </Link>
        </header>

        <div className="flex flex-1 items-start justify-center px-5 pb-12 pt-4 sm:px-8 lg:items-center lg:pt-0">
          <div className="w-full max-w-md">
            {isRegister ? (
              <RegisterPanel form={registerForm} setForm={setRegisterForm} slug={slug} />
            ) : (
              <>
                <LoginPanel />
                <div className="mt-12 rounded-2xl bg-charcoal p-4 lg:hidden">
                  <p className="mb-3 text-sm font-semibold text-white/80">Ce que vos clients reçoivent sur WhatsApp</p>
                  <ShopLinkPreview {...preview} />
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

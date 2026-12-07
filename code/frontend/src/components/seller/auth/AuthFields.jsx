import { useId, useState } from "react";
import { EyeIcon, EyeOffIcon } from "../../icons.jsx";

export const inputClass =
  "w-full rounded-lg border bg-white px-3.5 py-3 text-[15px] text-ink outline-none transition placeholder:text-gray-400 focus:border-brand-dark focus:ring-2 focus:ring-brand/25 aria-[invalid=true]:border-error aria-[invalid=true]:focus:ring-error/20 border-black/15";

/**
 * Champ de formulaire : label, aide facultative et message d'erreur reliés
 * au contrôle via aria-describedby. `children` reçoit les props d'accessibilité.
 */
export function Field({ label, hint, error, optional = false, children }) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-2 text-sm font-semibold text-ink">
        {label}
        {optional && <span className="text-xs font-normal text-muted">Facultatif</span>}
      </label>
      <div className="mt-1.5">
        {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-error-dark">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={hintId} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

/** Mot de passe avec bouton afficher/masquer. */
export function PasswordInput({ value, onChange, autoComplete, ...rest }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        {...rest}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        className={`${inputClass} pr-12`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-lg text-muted transition hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-dark"
      >
        {visible ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
      </button>
    </div>
  );
}

export function SubmitButton({ children, busy, busyLabel }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-ink px-4 py-3 text-[15px] font-bold text-white transition hover:bg-coal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dark disabled:cursor-wait disabled:opacity-70"
    >
      {busy ? busyLabel : children}
    </button>
  );
}

export function FormAlert({ children }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-lg border border-error/20 bg-red-50 px-3.5 py-3 text-sm text-error-dark">
      {children}
    </p>
  );
}

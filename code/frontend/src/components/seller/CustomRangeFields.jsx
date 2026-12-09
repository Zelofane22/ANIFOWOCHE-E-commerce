/**
 * Champs « Du / Au » de la période personnalisée (desktop et mobile).
 * `invalid` signale une date de début postérieure à la date de fin.
 */
export default function CustomRangeFields({ dateFrom, dateTo, onDateFromChange, onDateToChange, invalid = false, dark = false }) {
  const labelClass = dark ? "text-white/60" : "text-muted";
  const inputClass = dark
    ? "border-white/15 bg-white/10 text-white [color-scheme:dark] focus:border-brand"
    : "border-black/[0.12] bg-white text-ink focus:border-brand";

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3">
        <label className={`flex min-w-0 flex-1 flex-col gap-1 text-xs font-semibold lg:max-w-[200px] ${labelClass}`}>
          Du
          <input
            type="date"
            value={dateFrom}
            max={dateTo || undefined}
            onChange={(e) => onDateFromChange(e.target.value)}
            className={`w-full rounded-[10px] border px-3 py-2 text-sm focus:outline-none ${inputClass}`}
          />
        </label>
        <label className={`flex min-w-0 flex-1 flex-col gap-1 text-xs font-semibold lg:max-w-[200px] ${labelClass}`}>
          Au
          <input
            type="date"
            value={dateTo}
            min={dateFrom || undefined}
            onChange={(e) => onDateToChange(e.target.value)}
            className={`w-full rounded-[10px] border px-3 py-2 text-sm focus:outline-none ${inputClass}`}
          />
        </label>
      </div>
      {invalid ? (
        <p className={`mt-2 text-xs font-semibold ${dark ? "text-red-300" : "text-red-600"}`}>
          La date de début doit précéder la date de fin.
        </p>
      ) : (!dateFrom || !dateTo) && (
        <p className={`mt-2 text-xs ${dark ? "text-white/50" : "text-[#9CA3AF]"}`}>
          Choisissez les deux dates pour afficher la période.
        </p>
      )}
    </div>
  );
}

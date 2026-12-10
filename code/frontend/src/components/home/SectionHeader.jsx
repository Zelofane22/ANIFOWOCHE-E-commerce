import { Link } from "react-router";

export default function SectionHeader({ title, to = "/catalogue", linkLabel = "Tout voir", children }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-bold text-ink sm:text-2xl">{title}</h2>
        {children}
      </div>
      {to && (
        <Link to={to} className="text-sm font-semibold text-brand-dark hover:underline">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

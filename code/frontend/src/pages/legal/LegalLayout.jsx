import { Link } from "react-router";
import { ChevronRightIcon } from "../../components/icons.jsx";
import Seo from "../../components/Seo.jsx";
import {
  COMPANY,
  LEGAL_PAGES,
  LEGAL_UPDATED_AT,
  LEGAL_UPDATED_AT_ISO,
} from "../../constants/legal.js";

// Section de document légal : titre ancré + contenu. Le scroll-mt compense la
// navbar fixe quand on arrive via le sommaire (#ancre).
export function LegalSection({ id, title, children }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-titre`}
      className="scroll-mt-24 border-t border-black/10 pt-8 first:border-0 first:pt-0"
    >
      <h2 id={`${id}-titre`} className="text-xl font-bold text-ink">
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-[15px] leading-7 text-ink/80">{children}</div>
    </section>
  );
}

export function LegalList({ items }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5 marker:text-brand-dark">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

// Tableau responsive : défilement horizontal sur mobile, en-têtes accessibles.
export function LegalTable({ caption, headers, rows }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-black/10">
      <table className="w-full min-w-[34rem] text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted">
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col" className="px-4 py-3 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-black/10">
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, index) =>
                index === 0 ? (
                  <th
                    key={index}
                    scope="row"
                    className="px-4 py-3 align-top font-semibold text-ink"
                  >
                    {cell}
                  </th>
                ) : (
                  <td key={index} className="px-4 py-3 align-top text-ink/75">
                    {cell}
                  </td>
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Bloc d'identité de l'éditeur, repris dans la confidentialité et les CGU.
export function CompanyDetails() {
  const rows = [
    ["Dénomination sociale", COMPANY.legalName],
    ["Nom commercial", COMPANY.brand],
    ["RCCM", COMPANY.rccm],
    ["IFU", COMPANY.ifu],
    ["Siège social", COMPANY.address],
    ["E-mail", COMPANY.email],
    ["Téléphone", COMPANY.phone],
    ["Hébergeur du site", COMPANY.host],
    ...(COMPANY.apdpReference ? [["Formalité APDP", COMPANY.apdpReference]] : []),
  ];

  return (
    <dl className="grid gap-x-6 gap-y-2 rounded-xl border border-black/10 bg-surface-muted p-4 text-sm sm:grid-cols-[11rem_1fr]">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="font-semibold text-ink">{label}</dt>
          <dd className="text-ink/75">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function LegalLayout({ title, description, path, sections, summary, children }) {
  const others = LEGAL_PAGES.filter((page) => page.path !== path);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-10">
      <Seo
        title={title}
        description={description}
        path={path}
        breadcrumbs={[
          { name: "Accueil", path: "/" },
          { name: "Informations légales" },
          { name: title },
        ]}
      />

      <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-1 text-sm text-muted">
        <Link to="/" className="transition hover:text-brand-dark">
          Accueil
        </Link>
        <ChevronRightIcon size={14} />
        <span>Informations légales</span>
        <ChevronRightIcon size={14} />
        <span aria-current="page" className="font-semibold text-ink">
          {title}
        </span>
      </nav>

      <header className="mt-4 rounded-2xl border border-black/10 bg-brand-pale/60 p-6 md:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-dark">
          Informations légales
        </p>
        <h1 className="mt-2 text-3xl font-bold leading-tight text-ink md:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted">
          Dernière mise à jour :{" "}
          <time dateTime={LEGAL_UPDATED_AT_ISO}>{LEGAL_UPDATED_AT}</time>
        </p>
        {summary && <p className="mt-4 max-w-3xl leading-7 text-ink/80">{summary}</p>}
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <article className="space-y-8">{children}</article>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav aria-label="Sommaire du document" className="hidden rounded-xl border border-black/10 bg-white p-4 lg:block">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Sommaire</p>
            <ol className="mt-3 space-y-2 text-sm">
              {sections.map((section, index) => (
                <li key={section.id} className="flex gap-2">
                  <span aria-hidden="true" className="w-4 shrink-0 text-right font-semibold text-brand-dark">
                    {index + 1}.
                  </span>
                  <a href={`#${section.id}`} className="text-ink/75 transition hover:text-brand-dark">
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="mt-4 rounded-xl border border-black/10 bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Autres documents</p>
            <ul className="mt-3 space-y-2">
              {others.map((page) => (
                <li key={page.path}>
                  <Link
                    to={page.path}
                    className="group flex items-center justify-between gap-2 text-sm font-semibold text-ink transition hover:text-brand-dark"
                  >
                    {page.label}
                    <ChevronRightIcon size={14} className="shrink-0 text-muted group-hover:text-brand-dark" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

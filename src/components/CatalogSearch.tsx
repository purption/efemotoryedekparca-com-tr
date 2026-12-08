"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export type SearchEntry = {
  label: string;
  group?: string;
  href: string;
  keywords?: string[];
};

function tokens(value: string) {
  const normalized = value.toLocaleLowerCase("tr").replace(/ı/g, "i")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return normalized.split(/[^a-z0-9]+/).filter(Boolean);
}

function matches(value: string, query: string[]) {
  const words = tokens(value);
  return query.every(word => {
    if (words.some(candidate => candidate.startsWith(word))) return true;
    // A singular search such as "fren balatası" should also match "Fren Balataları".
    const stem = word.replace(/(?:lari|leri|lar|ler|si|su|i|u)$/, "");
    return stem.length >= 3 && words.some(candidate => candidate.startsWith(stem));
  });
}

function ReadQuery({ onChange }: { onChange: (value: string) => void }) {
  const params = useSearchParams();
  const query = params.get("q") || "";
  useEffect(() => onChange(query), [query, onChange]);
  return null;
}

export default function CatalogSearch({ entries, children }: { entries: SearchEntry[]; children: ReactNode }) {
  const [query, setQuery] = useState("");
  const searchWords = tokens(query).filter(word => !["yedek", "parca", "parcalari", "motosiklet"].includes(word));
  const searching = query.trim().length > 0;
  const nameMatches: { entry: SearchEntry; context: string }[] = [];
  const exampleMatches: typeof nameMatches = [];
  for (const entry of searching ? entries : []) {
    const name = [entry.label, entry.group].join(" ");
    if (matches(name, searchWords)) {
      nameMatches.push({ entry, context: entry.group || "Parça grubu" });
    } else {
      const example = entry.keywords?.find(term => matches(name + " " + term, searchWords));
      if (example) exampleMatches.push({ entry, context: example });
    }
  }
  const results = [...nameMatches, ...exampleMatches];

  function updateQuery(value: string) {
    setQuery(value);
    const url = new URL(window.location.href);
    if (value) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  }

  return (
    <>
      <Suspense fallback={null}><ReadQuery onChange={setQuery} /></Suspense>
      <form className="catalog-search" role="search" action="/motosiklet-yedek-parca/" method="get"
        onSubmit={event => { event.preventDefault(); updateQuery(query.trim()); }}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>
        </svg>
        <label htmlFor="catalog-query" className="catalog-visually-hidden">Katalogda parça ara</label>
        <input id="catalog-query" type="search" name="q" value={query}
          onChange={event => updateQuery(event.target.value)}
          placeholder="Parça adı, model veya kod ara" autoComplete="off"/>
        <button type="submit">Ara</button>
      </form>
      {searching ? (
        <section className="catalog-results" aria-label="Arama sonuçları">
          <div className="catalog-section-head">
            <h2>Arama sonuçları</h2>
            <span role="status">{results.length} sonuç</span>
          </div>
          {results.length ? (
            <ul className="catalog-result-list">
              {results.map(({ entry, context }) => (
                <li key={entry.href}>
                  <Link href={entry.href} prefetch={false}>
                    <strong>{entry.label}</strong>
                    <span>{context}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="catalog-empty">
              <h3>“{query}” için eşleşme bulunamadı.</h3>
              <p>Parça adını kısaltarak veya varsa parça koduyla yeniden arayabilirsiniz.</p>
              <button type="button" onClick={() => updateQuery("")}>Tüm parça gruplarını göster</button>
            </div>
          )}
        </section>
      ) : children}
    </>
  );
}

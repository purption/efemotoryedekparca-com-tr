import type { Metadata } from "next";
import Link from "next/link";
import CatalogSearch, { type SearchEntry } from "@/components/CatalogSearch";
import { categories, catalogPath, categoryPath, partPath } from "@/data/catalog";
import { brands } from "@/data/brands";
import { CatalogNav } from "./_components/CatalogNav";

export const metadata: Metadata = {
  title: "Motosiklet Yedek Parça Kataloğu",
  description: "Motor, fren, elektrik ve aktarma parçalarını motosiklet yedek parça kataloğunda inceleyin. Parça adı, model veya referans koduyla arama yapın.",
  alternates: { canonical: catalogPath + "/" },
};

const entries: SearchEntry[] = [
  ...categories.flatMap(category => [
    { label: category.name, href: categoryPath(category) },
    ...category.parts.map(part => ({
      label: part.name, group: category.name, href: partPath(category, part), keywords: part.examples,
    })),
  ]),
  ...brands.map(brand => ({
    label: brand.name, group: "Marka ve modeller", href: `/markalar/${brand.slug}/`,
    keywords: brand.models.map(model => `${brand.name} ${model}`),
  })),
];

export default function CatalogPage() {
  return (
    <main id="icerik" className="catalog-page">
      <div className="shell">
        <CatalogNav />
        <header className="catalog-heading">
          <h1>Motosiklet yedek parça kataloğu</h1>
          <p>İhtiyacınız olan parçayı adıyla arayın veya parça gruplarını inceleyin.</p>
        </header>
        <CatalogSearch entries={entries}>
          <section aria-labelledby="catalog-groups">
            <div className="catalog-section-head">
              <h2 id="catalog-groups">Parça grupları</h2>
              <span>{categories.length} kategori</span>
            </div>
            <div className="catalog-feature-grid">
              {categories.filter(group => group.image).map(group => (
                <Link key={group.slug} href={categoryPath(group)} className="catalog-feature">
                  <img src={group.image} alt="" width="480" height="270" loading="lazy"/>
                  <div><h3>{group.name}</h3><p>{group.description}</p></div>
                </Link>
              ))}
            </div>
            <div className="catalog-group-grid">
              {categories.filter(group => !group.image).map(group => (
                <Link key={group.slug} href={categoryPath(group)} className="catalog-group" prefetch={false}>
                  <h3>{group.name}</h3><p>{group.description}</p>
                </Link>
              ))}
            </div>
          </section>
        </CatalogSearch>
      </div>
    </main>
  );
}

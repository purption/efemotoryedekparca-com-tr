import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categories, categoryPath, partPath } from "@/data/catalog";
import { categoryStoreUrl } from "@/data/catalog-store";
import { CatalogNav } from "../_components/CatalogNav";

type RouteProps = { params: Promise<{ kategori: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map(category => ({ kategori: category.slug }));
}

async function resolveCategory(params: RouteProps["params"]) {
  const { kategori } = await params;
  return categories.find(group => group.slug === kategori) ?? notFound();
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const category = await resolveCategory(params);
  return {
    title: `${category.name} | Motosiklet Yedek Parça Kataloğu`,
    description: category.description + " Parça türlerini keşfedin ve Efe Motor mağazasında bu gruptaki ürünleri inceleyin.",
    alternates: { canonical: categoryPath(category) },
  };
}

export default async function CategoryPage({ params }: RouteProps) {
  const category = await resolveCategory(params);
  return (
    <main id="icerik" className="catalog-page">
      <div className="shell">
        <CatalogNav category={category} />
        <header className={`catalog-heading catalog-detail-heading${category.image ? " has-image" : ""}`}>
          <div>
            <h1>{category.name}</h1><p>{category.description}</p>
            <a className="button primary category-store-link" href={categoryStoreUrl(category)}>Bu grubu mağazada incele</a>
          </div>
          {category.image && <img src={category.image} alt="" width="440" height="220" />}
        </header>
        <section aria-labelledby="catalog-parts">
          <div className="catalog-section-head">
            <h2 id="catalog-parts">Parça türleri</h2><span>{category.parts.length} parça türü</span>
          </div>
          <ul className="catalog-part-grid">
            {category.parts.map(part => (
              <li key={part.slug}>
                <Link href={partPath(category, part)} prefetch={false}>
                  <h3>{part.name}</h3><p>{part.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}

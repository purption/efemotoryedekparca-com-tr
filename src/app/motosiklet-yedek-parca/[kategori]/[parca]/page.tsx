import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categories, catalogPath, categoryPath, partPath } from "@/data/catalog";
import { whatsappMessageUrl } from "@/data/business";
import { partStoreUrl } from "@/data/catalog-store";
import { CatalogNav } from "../../_components/CatalogNav";

type RouteProps = { params: Promise<{ kategori: string; parca: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.flatMap(category => category.parts.map(part => ({
    kategori: category.slug, parca: part.slug,
  })));
}

async function resolvePart(params: RouteProps["params"]) {
  const { kategori, parca } = await params;
  const category = categories.find(item => item.slug === kategori);
  const part = category?.parts.find(item => item.slug === parca);
  if (!category || !part) notFound();
  return { category, part };
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { category, part } = await resolvePart(params);
  return {
    title: `${part.name} | ${category.name}`,
    description: part.description,
    alternates: { canonical: partPath(category, part) },
  };
}

export default async function PartPage({ params }: RouteProps) {
  const { category, part } = await resolvePart(params);
  const related = category.parts.filter(item => item.slug !== part.slug).slice(0, 4);
  const enquiryUrl = whatsappMessageUrl(`Merhaba, ${category.name} grubundaki ${part.name} hakkında bilgi almak istiyorum.`);
  return (
    <main id="icerik" className="catalog-page">
      <div className="shell">
        <CatalogNav category={category} part={part} />
        <header className="catalog-heading">
          <h1>{part.name}</h1>
          <a className="button primary category-store-link" href={partStoreUrl(category, part)}>Mağazadaki ürünleri incele</a>
        </header>
        <div className="catalog-part-content">
          <div>
            <section className="catalog-part-copy">
              <h2>Parça seçimi</h2>
              <p>{part.description}</p>
            </section>
            {part.examples && (
              <section className="catalog-part-examples">
                <h2>Katalogdan örnekler</h2>
                <ul>{part.examples.map(example => <li key={example}>{example}</li>)}</ul>
              </section>
            )}
          </div>
          <aside className="catalog-enquiry">
            <h2>Modelinize uygun mu?</h2>
            <p>Motosikletinizin marka, model ve üretim yılını paylaşın. Varsa eski parçanın kodunu veya fotoğrafını da ekleyin.</p>
            <a href={enquiryUrl}>WhatsApp’tan parça sor</a>
          </aside>
        </div>
        <section className="catalog-related" aria-labelledby="related-title">
          <h2 id="related-title">{related.length ? "Aynı gruptaki parçalar" : "Kataloğa göz atın"}</h2>
          <div>
            {related.map(item => <Link key={item.slug} href={partPath(category, item)}>{item.name}</Link>)}
            <Link href={categoryPath(category)}>{category.name} grubunu incele</Link>
            {!related.length && <Link href={catalogPath + "/"}>Tüm parça grupları</Link>}
          </div>
        </section>
      </div>
    </main>
  );
}

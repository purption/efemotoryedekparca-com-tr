import type { Metadata } from "next";
import { Store } from "lucide-react";
import { categories, catalogPath } from "@/data/catalog";
import { categoryStoreUrl } from "@/data/catalog-store";
import "../catalog.css";

export const metadata: Metadata = {
  title: "Yedek Parça",
  description: "Motor aksamları, fren, zincir, dişli, elektrik ve diğer motosiklet yedek parça gruplarını inceleyin. İlgili grubu Efe Motor mağazasında açın.",
  alternates: { canonical: catalogPath + "/" },
};

export default function PartsPage() {
  return (
    <main id="icerik" className="catalog-hub hub-parts">
      <div className="shell">
        <header className="hub-parts-intro">
          <h1>Yedek Parça</h1>
          <p>Aradığınız parça grubunu seçin. Ürünleri, güncel fiyatları ve stok durumunu mağazada görebilirsiniz.</p>
        </header>
        <ul className="hub-feature-grid" aria-label="Öne çıkan parça grupları">
          {categories.filter(group => group.image).map(group => (
            <li key={group.slug}>
              <a className="hub-feature-card" href={categoryStoreUrl(group)} aria-label={`${group.name} koleksiyonunu mağazada incele`}>
                <div className="hub-part-photo">
                  <img src={group.image} width="640" height="480" alt="" />
                </div>
                <div className="hub-card-caption">
                  <h2>{group.name}</h2><Store size={18} aria-hidden="true" />
                </div>
                <p>{group.description}</p>
              </a>
            </li>
          ))}
        </ul>
        <section className="hub-more-parts" aria-labelledby="hub-more-title">
          <h2 id="hub-more-title">Diğer parça grupları</h2>
          <ul className="hub-collection-list">
            {categories.filter(group => !group.image).map(group => (
              <li key={group.slug}>
                <a href={categoryStoreUrl(group)}>
                  <div><h3>{group.name}</h3><p>{group.description}</p></div>
                  <Store size={17} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}

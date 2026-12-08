import type { Metadata } from "next";
import { Store } from "lucide-react";
import { brands, brandStoreUrl } from "@/data/brands";
import "../catalog.css";

export const metadata: Metadata = {
  title: "Markalar",
  description: "Honda, Yamaha, Mondial, Kuba, RKS, TVS, Bajaj ve Arora motosiklet yedek parçalarını Efe Motor’un marka koleksiyonlarında inceleyin.",
  alternates: { canonical: "/markalar/" },
};

export default function BrandsPage() {
  return (
    <main id="icerik" className="catalog-hub hub-brands">
      <div className="shell">
        <header className="hub-brand-intro">
          <div className="hub-brand-copy">
            <h1>Markalar</h1>
            <p>Motosikletinizin markasını seçip Efe Motor mağazasındaki yedek parçaları inceleyin.</p>
          </div>
          <picture className="hub-editorial-photo">
            <source media="(max-width: 650px)" srcSet="/images/sport-mobile.webp" />
            <img src="/images/sport.webp" width="1760" height="640" alt="" />
          </picture>
        </header>
        <ul className="hub-brand-grid" aria-label="Mağazadaki marka koleksiyonları">
          {brands.map(brand => (
            <li id={brand.slug} key={brand.slug}>
              <a className="hub-brand-card" href={brandStoreUrl(brand)}
                aria-label={`${brand.name} yedek parçalarını mağazada incele`}>
                <div className="hub-brand-logo">
                  <img src={`/brands/${brand.slug}.webp`} width="180" height="64" alt="" loading="lazy" />
                </div>
                <div className="hub-card-caption">
                  <span>{brand.name}</span><Store size={18} aria-hidden="true" />
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

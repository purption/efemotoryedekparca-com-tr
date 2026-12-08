import type { Metadata } from "next";
import Image from "next/image";
import { brands } from "../../data/brands";
import "../company.css";

export const metadata: Metadata = {
  title: "Motosiklet Markaları",
  description: "Honda, Yamaha, Mondial, Kuba, RKS, TVS, Bajaj ve Arora modellerine göre motosiklet yedek parçalarını inceleyin ve Efe Motor mağaza koleksiyonlarına ulaşın.",
  alternates: { canonical: "/markalar/" },
};

export default function BrandsPage() {
  return (
    <main id="icerik" className="company-page">
      <div className="shell">
        <nav className="company-crumbs" aria-label="Sayfa yolu">
          <a href="/">Ana sayfa</a><span aria-hidden="true">/</span><span aria-current="page">Markalar</span>
        </nav>
        <header className="company-heading">
          <h1>Motosiklet markaları</h1>
          <p>Motosikletinizin markasını ve modelini seçin. Modele göre parça örneklerini inceleyebilir, Efe Motor mağazasında ilgili koleksiyona geçebilirsiniz.</p>
        </header>
        <ul className="brand-grid" aria-label="Motosiklet markaları">
          {brands.map((brand) => (
            <li key={brand.slug}>
              <a className="brand-card" href={`/markalar/${brand.slug}/`}>
                <span className="brand-logo">
                  <Image src={`/brands/${brand.slug}.webp`} alt="" width={150} height={76} />
                </span>
                <span className="brand-card-text">
                  <strong>{brand.name}</strong>
                  <span>{brand.models.length} model ve seri</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <a className="company-text-link brand-catalog-link" href="/motosiklet-yedek-parca/">Tüm parça gruplarını incele</a>
      </div>
    </main>
  );
}

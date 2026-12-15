import type { Metadata } from "next";
import { brands } from "@/data/brands";
import { motorcycles } from "@/data/motorcycles";
import BrandCatalog from "./BrandCatalog";
import "../home.css";
import "./markalar.css";

export const metadata: Metadata = {
  title: "Markalar ve Motosiklet Modelleri",
  description: "Mondial, Kuba, RKS, TVS, Bajaj, Honda, Yamaha ve Arora motosiklet modellerini üç boyutlu inceleyin. Modelinize ait yedek parçaları Efe Motor mağazasında bulun.",
  alternates: { canonical: "/markalar/" },
};

export default function BrandsPage() {
  return (
    <main id="icerik">
      <BrandCatalog />
      <noscript>
        <style>{".brand-catalog { display:none }"}</style>
        <div className="shell brand-directory">
          <h1>Markalar</h1>
          {brands.map(brand => (
            <section key={brand.slug}>
              <h2>{brand.name}</h2>
              {motorcycles.filter(bike => bike.brand === brand.slug).map(bike =>
                <a href={bike.url} key={bike.slug}>{bike.name} yedek parçaları</a>
              )}
            </section>
          ))}
        </div>
      </noscript>
    </main>
  );
}

"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowUpRight, Box, ChevronLeft, ChevronRight, Rotate3D } from "lucide-react";
import JupiterViewer from "@/components/JupiterViewer";
import ModelPicker from "@/components/ModelPicker";
import { brands } from "@/data/brands";
import { motorcycles, type Motorcycle } from "@/data/motorcycles";

function subscribe(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}

function ModelWorkshop({ bike }: { bike: Motorcycle }) {
  const brand = brands.find(entry => entry.slug === bike.brand)!;
  const series = motorcycles.filter(entry => entry.brand === bike.brand);
  const position = series.indexOf(bike);
  const prev = series[(position + series.length - 1) % series.length];
  const next = series[(position + 1) % series.length];

  return (
    <section className="hero model-workshop" aria-labelledby="model-name">
      <div className="hero-inner">
        <div className="hero-copy">
          <a className="back-to-brand" href={`#${brand.slug}`}>
            <ArrowLeft size={17} aria-hidden="true" /> {brand.name} modelleri
          </a>
          <h1 id="model-name">{brand.name} <span>{bike.name.slice(brand.name.length + 1)}</span></h1>
          <p className="workshop-hint">
            <Rotate3D size={19} aria-hidden="true" />
            <span>Temsili 3B modeli sürükleyerek döndürün.<br />
              Animasyonu duraklatmak için <span className="with-mouse">tıklayın</span><span className="with-touch">dokunun</span>.
            </span>
          </p>
          <a className="button hero-store" href={bike.url} aria-label={bike.name + " yedek parçalarını mağazada incele"}>
            Yedek parçaları incele <ArrowUpRight size={19} aria-hidden="true" />
          </a>
        </div>
        <JupiterViewer key={bike.slug} model={bike} />
        <nav className="hero-model-link model-switch" aria-label={brand.name + " modelleri"}>
          <a href={`#${prev.slug}`} aria-label={"Önceki model, " + prev.name} title={prev.name}>
            <ChevronLeft size={21} aria-hidden="true" />
          </a>
          <span>{position + 1} / {series.length}</span>
          <a href={`#${next.slug}`} aria-label={"Sonraki model, " + next.name} title={next.name}>
            <ChevronRight size={21} aria-hidden="true" />
          </a>
        </nav>
      </div>
    </section>
  );
}

export default function BrandCatalog() {
  // Each selection has a shareable address within the single static Markalar page.
  const slug = useSyncExternalStore(subscribe, () => location.hash.slice(1), () => "");
  const bike = motorcycles.find(entry => entry.slug === slug);

  useEffect(() => {
    if (slug && slug !== "icerik") window.scrollTo(0, 0);
    if (!bike) return;
    const originalTitle = document.title;
    document.title = bike.name + " Yedek Parça | Efe Motor";
    return () => { document.title = originalTitle; };
  }, [bike, slug]);

  if (bike) return <ModelWorkshop bike={bike} />;
  return (
    <div className="shell brand-catalog">
      <header className="catalog-heading">
        <h1>Markalar</h1>
        <p><Box size={20} aria-hidden="true" /> Parçaları üç boyutlu incelemek için bir model seçin.</p>
      </header>
      <ModelPicker brandSlug={slug} key={slug} />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Store } from "lucide-react";
import JupiterViewer from "@/components/JupiterViewer";
import { brands } from "@/data/brands";
import { categories, catalogPath } from "@/data/catalog";
import { categoryStoreUrl } from "@/data/catalog-store";
import { jupiterStoreUrl } from "@/data/model-store";
import { business } from "@/data/business";
import { siteOrigin } from "@/data/site";
import "./home.css";

const title = "Motosiklet Yedek Parça | Efe Motor";
const description = "TVS Jupiter 125’i üç boyutlu inceleyin. Motosiklet markalarını ve parça gruplarını keşfedin, yedek parçaları Efe Motor mağazasında bulun.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", locale: "tr_TR", siteName: business.name, url: "/", title, description,
    images: [{ url: "/images/jupiter-125-social.webp", width: 1200, height: 630, alt: "Grenajlarında Efe Motor logoları bulunan beyaz TVS Jupiter 125" }],
  },
};

const specs = [
  ["Motor hacmi", "124,8 cc"],
  ["Aktarma", "CVT"],
  ["Ön fren", "Disk"],
];
const partExamples = ["Silindir, piston ve krank", "Balata, disk ve kaliper", "Zincir ve dişli setleri", "Statör, beyin ve regülatör"];

export default function Home() {
  return <main id="icerik">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
      "@context": "https://schema.org", "@type": "Organization", name: business.name,
      url: siteOrigin, logo: siteOrigin + "/brands/logo.webp", telephone: business.phoneHref.slice(4),
    }) }} />
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="hero-eyebrow">Motosiklet yedek parça</p>
          <h1 id="hero-title">TVS Jupiter <em>125</em></h1>
          <p className="hero-summary">Jupiter 125’i döndürerek parçalarını keşfedin. 110 ve 125 cc modellerin yedek parçalarını mağazada inceleyin.</p>
          <a className="button primary hero-store" href={jupiterStoreUrl}><Store size={18} aria-hidden="true" /> Jupiter parçalarını mağazada gör</a>
        </div>
        <JupiterViewer />
        <dl className="hero-specs" aria-label="TVS Jupiter 125 Disc teknik özellikleri">
          {specs.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>
    </section>
    <section className="home-brands" aria-label="Motosiklet markaları">
      <div className="shell home-brands-inner">
        <Link className="home-brands-title" href="/markalar/">Markalar</Link>
        <div className="home-logos">{brands.map(brand => (
          <Link key={brand.slug} href={`/markalar/#${brand.slug}`} aria-label={brand.name + " markasını incele"}>
            <img className={`home-logo logo-${brand.slug}`} src={`/brands/${brand.slug}.webp`} alt={brand.name} width="96" height="32" loading="lazy" />
          </Link>
        ))}</div>
      </div>
    </section>
    <section className="home-parts shell" aria-labelledby="parts-title">
      <div className="home-parts-heading">
        <h2 id="parts-title">Yedek parça grupları</h2>
        <Link className="home-all-parts" href={catalogPath + "/"}>Tüm grupları incele</Link>
      </div>
      <div className="home-part-grid">
        {categories.slice(0, 4).map((category, i) => (
          <a className="home-part" key={category.slug} href={categoryStoreUrl(category)} aria-label={category.name + " parçalarını mağazada incele"}>
            <div className="home-part-image"><img src={category.image} width="640" height="480" alt="" loading="lazy" /></div>
            <div className="home-part-caption"><h3>{category.name}</h3><p>{partExamples[i]}</p></div>
          </a>
        ))}
      </div>
    </section>
  </main>;
}

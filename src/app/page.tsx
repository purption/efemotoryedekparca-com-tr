import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Headset, LayoutGrid, MessageCircle, Store } from "lucide-react";
import ModelPicker from "@/components/ModelPicker";
import JupiterViewer from "@/components/JupiterViewer";
import { categories, categoryPath, catalogPath } from "@/data/catalog";
import { brands, modelPath } from "@/data/brands";
import { modelStoreUrl } from "@/data/model-store";
import { business } from "@/data/business";
import { siteOrigin } from "@/data/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", locale: "tr_TR", siteName: "Efe Motor Yedek Parça", url: "/",
    title: "Efe Motor | Motosiklet Yedek Parça Rehberi",
    description: "TVS Jupiter 125’i üç boyutlu inceleyin. Motosikletinizin marka ve modelini seçerek Efe Motor mağazasında ilgili yedek parçalara ulaşın.",
    images: [{ url: "/images/jupiter-125-social.webp", width: 1200, height: 630, alt: "Efe Motor için modellenen TVS Jupiter 125" }],
  },
};

const cardDescriptions = ["Silindir, piston ve krank", "Balata, disk ve kaliper", "Zincir ve dişli setleri", "Statör, beyin ve regülatör"];
const tvs = brands.find(brand => brand.slug === "tvs")!;

export default function Home() {
  return <main id="icerik">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
      "@context": "https://schema.org", "@type": "Organization", name: business.name,
      url: siteOrigin, logo: siteOrigin + "/brands/logo.webp", telephone: "+905535022916",
    })}} />
    <div className="home-intro">
    <section className="hero" aria-labelledby="hero-title">
      <div className="shell hero-inner">
        <div className="hero-copy">
          <div className="kicker hero-kicker"><i aria-hidden="true" /> MOTOSİKLET YEDEK PARÇA REHBERİ</div>
          <h1 id="hero-title">TVS JUPITER <em>125</em></h1>
          <p>Jupiter 125’i döndürün. Kaportadan piston segmanlarına kadar parçaları adım adım inceleyin. Modelinize uygun yedek parçaları Efe Motor mağazasında bulun.</p>
          <div className="hero-actions">
            <a className="button primary" href={modelStoreUrl(tvs, "Jupiter")}><Store size={17} aria-hidden="true" />Mağazada parçaları gör</a>
            <Link prefetch={false} className="button glass" href={modelPath(tvs, "Jupiter")}><BookOpen size={17} aria-hidden="true" />Jupiter rehberi</Link>
          </div>
          <dl className="hero-specs" aria-label="Jupiter 125 Disc teknik özellikleri">
            <div><dt>Motor hacmi</dt><dd>124,8 cc</dd></div>
            <div><dt>Aktarma</dt><dd>CVT</dd></div>
            <div><dt>Ön fren</dt><dd>Disk</dd></div>
          </dl>
        </div>
        <JupiterViewer />
      </div>
    </section>
    <ModelPicker />
    </div>
    <section className="home-catalog" aria-labelledby="category-title">
      <div className="shell">
        <div className="section-heading"><div>
          <div className="kicker"><i aria-hidden="true" /> PARÇA KATALOĞU</div>
          <h2 id="category-title">Parça kategorileri</h2>
        </div><Link prefetch={false} className="text-action" href={catalogPath + "/"}><LayoutGrid size={16} aria-hidden="true" /> Tüm kategoriler</Link></div>
        <div className="featured-categories">
          {categories.slice(0, 4).map((category, i) => <Link prefetch={false} className="category-card" key={category.slug} href={categoryPath(category)}>
            <div className="category-picture"><img src={category.image} width="640" height="480" loading="lazy" alt="" /></div>
            <div className="category-caption"><h3>{category.name}</h3><p>{cardDescriptions[i]}</p></div>
          </Link>)}
        </div>
      </div>
    </section>
    <section className="brand-rail" aria-label="Markaya göre yedek parça">
      <div className="shell rail-inner">
        <Link prefetch={false} href="/markalar/" className="rail-label">Katalogdaki<br /><strong>markalar</strong></Link>
        <div className="rail-logos">{brands.map(({slug, name}) =>
          <Link prefetch={false} key={slug} href={"/markalar/" + slug + "/"} aria-label={name + " yedek parça"}>
            <img src={"/brands/" + slug + ".webp"} alt={name} width="110" height="32" loading="lazy" className={"rail-logo logo-" + slug} />
          </Link>
        )}</div>
      </div>
    </section>
    <section className="home-support" aria-labelledby="support-title">
      <div className="shell support-inner"><div className="support-lead"><div className="support-icon"><Headset size={32} strokeWidth={1.6} /></div><div>
        <h2 id="support-title">Parçanın uyumundan emin misiniz?</h2>
        <p>Marka, model ve üretim yılını paylaşın. Uygun parçayı birlikte belirleyelim.</p>
      </div></div><a className="button primary" href={business.whatsappUrl}><MessageCircle size={18} />WhatsApp’tan yazın</a></div>
    </section>
  </main>;
}

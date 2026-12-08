import type { Metadata } from "next";
import Link from "next/link";
import { LayoutGrid, Store } from "lucide-react";
import JupiterViewer from "@/components/JupiterViewer";
import { categories, categoryPath, catalogPath } from "@/data/catalog";
import { brands } from "@/data/brands";
import { modelStoreUrl } from "@/data/model-store";
import { business } from "@/data/business";
import { siteOrigin } from "@/data/site";

const title = "Motosiklet Yedek Parça Kataloğu | Efe Motor";
const description = "Markalara ve modellere göre motosiklet yedek parçalarını inceleyin. TVS Jupiter 110 ve 125 cc parçaları ile diğer modellerin koleksiyonlarına Efe Motor mağazasında ulaşın.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", locale: "tr_TR", siteName: "Efe Motor Yedek Parça", url: "/",
    title, description,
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
    <section className="hero" aria-labelledby="hero-title">
      <div className="shell hero-inner">
        <div className="hero-copy">
          <div className="kicker hero-kicker"><i aria-hidden="true" /> MOTOSİKLET YEDEK PARÇA KATALOĞU</div>
          <h1 id="hero-title">TVS JUPITER <em>125</em></h1>
          <p>TVS Jupiter 125’i döndürerek parçalarını inceleyin. Jupiter 110 ve 125 cc için fren, kaporta ve aktarma parçalarını Efe Motor mağazasında bulabilirsiniz.</p>
          <div className="hero-actions">
            <a className="button primary" href={modelStoreUrl(tvs, "Jupiter")}><Store size={17} aria-hidden="true" />Mağazada parçaları gör</a>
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
  </main>;
}

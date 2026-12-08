import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Headset, LayoutGrid, MessageCircle } from "lucide-react";
import { categories, categoryPath, catalogPath } from "@/data/catalog";
import { business } from "@/data/business";
import { siteOrigin } from "@/data/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const featuredBrands = [
  ["honda", "Honda"], ["yamaha", "Yamaha"], ["bajaj", "Bajaj"],
  ["tvs", "TVS"], ["mondial", "Mondial"], ["rks", "RKS"],
] as const;
const cardDescriptions = ["Silindir, piston ve krank", "Balata, disk ve kaliper", "Zincir ve dişli setleri", "Statör, beyin ve regülatör"];

export default function Home() {
  return <main id="icerik">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
      "@context": "https://schema.org", "@type": "Organization", name: business.name,
      url: siteOrigin, logo: siteOrigin + "/brands/logo.webp", telephone: "+905535022916",
    })}} />
    <section className="hero" aria-labelledby="hero-title">
      <picture className="hero-picture"><source media="(max-width: 600px)" srcSet="/images/hero-mobile.webp" />
        <img src="/images/hero.webp" alt="" fetchPriority="high" width="1760" height="640" />
      </picture>
      <div className="shell hero-inner">
        <div className="hero-copy">
          <div className="kicker hero-kicker"><i aria-hidden="true" /> EFE MOTOR KATALOĞU</div>
          <h1 id="hero-title">MOTOSİKLET<br /><em>YEDEK PARÇA</em></h1>
          <p>Motor aksamından fren sistemlerine, motosikletiniz için aradığınız parçayı katalogda bulun.</p>
          <div className="hero-actions">
            <Link prefetch={false} className="button red" href={catalogPath + "/"}><LayoutGrid size={18} />Kataloğu incele</Link>
            <Link prefetch={false} className="button glass" href="/iletisim/"><MessageCircle size={18} />Parça danışın</Link>
          </div>
        </div>
      </div>
    </section>
    <section className="brand-rail" aria-label="Markaya göre yedek parça">
      <div className="shell rail-inner">
        <Link prefetch={false} href="/markalar/" className="rail-label">Katalogdaki<br /><strong>markalar</strong></Link>
        <div className="rail-logos">{featuredBrands.map(([slug, name]) =>
          <Link prefetch={false} key={slug} href={"/markalar/" + slug + "/"} aria-label={name + " yedek parça"}>
            <img src={"/brands/" + slug + ".webp"} alt={name} width="110" height="32" className={"rail-logo logo-" + slug} />
          </Link>
        )}</div>
      </div>
    </section>
    <section className="home-catalog" aria-labelledby="category-title">
      <div className="shell">
        <div className="section-heading"><div>
          <div className="kicker"><i aria-hidden="true" /> PARÇA KATALOĞU</div>
          <h2 id="category-title">Parça kategorileri</h2>
        </div><Link prefetch={false} className="text-action" href={catalogPath + "/"}>Tüm kategoriler <ChevronRight size={17} /></Link></div>
        <div className="featured-categories">
          {categories.slice(0, 4).map((category, i) => <Link prefetch={false} className="category-card" key={category.slug} href={categoryPath(category)}>
            <div className="category-picture"><img src={category.image} width="640" height="480" loading="lazy" alt="" /></div>
            <div className="category-caption"><h3>{category.name}</h3><p>{cardDescriptions[i]}</p></div>
          </Link>)}
        </div>
      </div>
    </section>
    <section className="home-support" aria-labelledby="support-title">
      <div className="shell support-inner"><div className="support-lead"><div className="support-icon"><Headset size={32} strokeWidth={1.6} /></div><div>
        <h2 id="support-title">Parçanın uyumundan emin misiniz?</h2>
        <p>Marka, model ve üretim yılını paylaşın. Uygun parçayı birlikte belirleyelim.</p>
      </div></div><a className="button red" href={business.whatsappUrl}><MessageCircle size={18} />WhatsApp’tan yazın</a></div>
    </section>
  </main>;
}

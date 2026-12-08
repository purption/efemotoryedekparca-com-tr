import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { business } from "@/data/business";
import "../company.css";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: "Efe Motor Yedek Parça’yı tanıyın. Motosikletler için orijinal ve yan sanayi parçalar ile model uyumu hakkında bilgi alın.",
  alternates: { canonical: "/hakkimizda/" },
};

export default function AboutPage() {
  return (
    <main id="icerik" className="company-page">
      <div className="shell">
        <nav className="company-crumbs" aria-label="Sayfa yolu">
          <Link href="/">Ana sayfa</Link><span aria-hidden="true">/</span><span aria-current="page">Hakkımızda</span>
        </nav>
        <header className="company-heading">
          <h1>Hakkımızda</h1>
          <p>Efe Motor’da motosikletler için orijinal ve yan sanayi yedek parçalar tedarik ediyoruz.</p>
        </header>
        <section className="about-layout" aria-labelledby="about-catalog-title">
          <div className="about-photo">
            <Image src="/images/hero.webp" alt="" fill sizes="(max-width: 720px) 100vw, 48vw" />
          </div>
          <div className="about-copy">
            <h2 id="about-catalog-title">Motosiklet yedek parça kataloğumuz</h2>
            <p>Honda, Yamaha, Mondial, Kuba, RKS ve TVS gibi markaların motosikletlerine yönelik parçalarla çalışıyoruz. Kataloğumuzda silindir ve pistondan fren diskine, far grubundan zincir ve dişliye kadar parçaları motosikletteki görevlerine göre bulabilirsiniz.</p>
            <p>Benzer görünen iki parça, aynı modelin farklı yıllarında değişebilir. Uyum hakkında bilgi almak için ekibimizle parçanın kodunu ve motosikletinizin bilgilerini paylaşabilirsiniz.</p>
            <div className="about-actions">
              <a className="company-button" href={business.storeUrl}>Efe Motor mağazasına git</a>
              <Link className="company-text-link" href="/iletisim/">Bize ulaşın</Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

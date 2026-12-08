import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Store } from "lucide-react";
import { business } from "@/data/business";
import "../company.css";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: "Efe Motor Yedek Parça’yı ve motosikletler için tedarik ettiğimiz orijinal ve yan sanayi parçaları tanıyın.",
  alternates: { canonical: "/hakkimizda/" },
};

export default function AboutPage() {
  return (
    <main id="icerik" className="company-page">
      <header className="about-cover">
        <picture>
          <source media="(max-width: 640px)" srcSet="/images/hero-mobile.webp" />
          <img src="/images/hero.webp" width="1760" height="640" fetchPriority="high"
            alt="Motosiklet motorunun silindirleri ve egzoz boruları" />
        </picture>
        <div className="shell about-cover-inner">
          <nav className="company-crumbs" aria-label="Sayfa yolu">
            <Link href="/">Ana sayfa</Link>
            <ChevronRight aria-hidden="true" size={13} />
            <span aria-current="page">Hakkımızda</span>
          </nav>
          <h1>Hakkımızda</h1>
        </div>
      </header>

      <section className="shell about-story" aria-labelledby="about-story-title">
        <h2 id="about-story-title">Efe Motor <span>Yedek Parça</span></h2>
        <div className="about-story-text">
          <p className="about-intro">Motosikletler için orijinal ve yan sanayi yedek parçalar tedarik ediyoruz.</p>
          <p>Ürünlerimiz arasında silindirler, fren diskleri, farlar ve zincir dişli setleri bulunuyor. Mağazamızda Honda, Yamaha, TVS ve diğer markalar için parçaları inceleyebilirsiniz.</p>
          <div className="about-links">
            <a className="about-store-link" href={business.storeUrl}>
              <Store aria-hidden="true" size={18} /> Mağazayı ziyaret et
            </a>
            <Link className="about-brands-link" href="/markalar/">
              Markaları incele
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

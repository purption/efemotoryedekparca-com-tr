import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { brands, modelPath } from "../../../data/brands";
import { whatsappMessageUrl } from "../../../data/business";
import "../../company.css";

type BrandPageProps = { params: Promise<{ marka: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return brands.map((brand) => ({ marka: brand.slug }));
}

async function getBrand(params: BrandPageProps["params"]) {
  const { marka } = await params;
  const brand = brands.find(({ slug }) => slug === marka);
  if (!brand) notFound();
  return brand;
}

export async function generateMetadata({ params }: BrandPageProps): Promise<Metadata> {
  const brand = await getBrand(params);
  return {
    title: `${brand.name} Yedek Parça ve Modeller`,
    description: `${brand.name} motosiklet modellerini inceleyin. ${brand.models.slice(0, 3).join(", ")} ve diğer modeller için parça uyumu hakkında Efe Motor’dan bilgi alın.`,
    alternates: { canonical: `/markalar/${brand.slug}/` },
  };
}

export default async function BrandPage({ params }: BrandPageProps) {
  const brand = await getBrand(params);
  const models = [...brand.models].sort((a, b) => a.localeCompare(b, "tr", { numeric: true }));

  return (
    <main id="icerik" className="company-page">
      <div className="shell">
        <nav className="company-crumbs" aria-label="Sayfa yolu">
          <a href="/">Ana sayfa</a><span aria-hidden="true">/</span>
          <a href="/markalar/">Markalar</a><span aria-hidden="true">/</span>
          <span aria-current="page">{brand.name}</span>
        </nav>
        <header className="company-heading brand-heading">
          <div>
            <h1>{brand.name} yedek parça</h1>
            <p>Modelinizi seçip yedek parça sayfasını açın veya listeden doğrudan ekibimize ulaşın.</p>
          </div>
          <div className="brand-heading-logo">
            <Image src={`/brands/${brand.slug}.webp`} alt="" width={180} height={92} />
          </div>
        </header>
        <section className="brand-model-section" aria-labelledby="models-heading">
          <h2 id="models-heading">Modeller ve seriler</h2>
          <ul className="brand-models">
            {models.map((model) => (
              <li key={model}>
                <a className="brand-model-link" href={modelPath(brand, model)} aria-label={`${brand.name} ${model} yedek parçaları`}>
                  <strong>{model}</strong>
                </a>
                <a
                  className="brand-model-enquiry"
                  href={whatsappMessageUrl(`Merhaba, ${brand.name} ${model} için yedek parça hakkında bilgi almak istiyorum.`)}
                  aria-label={`${brand.name} ${model} için WhatsApp’tan parça sor`}
                >
                  WhatsApp’tan sor
                </a>
              </li>
            ))}
          </ul>
        </section>
        <a className="company-text-link brand-catalog-link" href="/motosiklet-yedek-parca/">Tüm parça gruplarını incele</a>
      </div>
    </main>
  );
}

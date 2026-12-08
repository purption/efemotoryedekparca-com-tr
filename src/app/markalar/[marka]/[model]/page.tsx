import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brands, modelPath, modelSlug } from "@/data/brands";
import "../../../company.css";

type LegacyModelPageProps = { params: Promise<{ marka: string; model: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return brands.flatMap(brand => brand.models.map(model => ({ marka: brand.slug, model: modelSlug(model) })));
}

async function destination(params: LegacyModelPageProps["params"]) {
  const { marka, model: slug } = await params;
  const brand = brands.find(item => item.slug === marka);
  const model = brand?.models.find(item => modelSlug(item) === slug);
  if (!brand || !model) notFound();
  return { name: `${brand.name} ${model}`, path: modelPath(brand, model) };
}

export async function generateMetadata({ params }: LegacyModelPageProps): Promise<Metadata> {
  const { name, path } = await destination(params);
  return {
    title: `${name} sayfasının yeni adresi`,
    robots: { index: false, follow: true },
    alternates: { canonical: path },
  };
}

export default async function LegacyModelPage({ params }: LegacyModelPageProps) {
  const { name, path } = await destination(params);
  return (
    <main id="icerik" className="company-page">
      <meta httpEquiv="refresh" content={`0;url=${path}`} />
      <div className="shell">
        <header className="company-heading">
          <h1>{name} yedek parça sayfası taşındı</h1>
          <a className="company-button model-store-button" href={path}>{name} sayfasını aç</a>
        </header>
      </div>
    </main>
  );
}

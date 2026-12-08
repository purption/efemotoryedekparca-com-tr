import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { brands, modelPath, modelSlug } from "@/data/brands";
import { whatsappMessageUrl } from "@/data/business";
import modelParts from "@/data/model-parts.json";
import "../../../company.css";

type ModelParams = { marka: string; model: string };
type ModelPageProps = { params: Promise<ModelParams> };

const exampleParts: Record<string, Record<string, string[]>> = modelParts;

export const dynamicParams = false;

export function generateStaticParams(): ModelParams[] {
  return brands.flatMap(brand => brand.models.map(model => ({ marka: brand.slug, model: modelSlug(model) })));
}

async function getModel(params: ModelPageProps["params"]) {
  const { marka, model: slug } = await params;
  const brand = brands.find(item => item.slug === marka);
  if (!brand) notFound();
  const model = brand.models.find(name => modelSlug(name) === slug);
  if (!model) notFound();
  return { brand, model };
}

export async function generateMetadata({ params }: ModelPageProps): Promise<Metadata> {
  const { brand, model } = await getModel(params);
  const name = `${brand.name} ${model}`;
  const examples = exampleParts[brand.slug]?.[model] ?? [];
  return {
    title: `${name} Yedek Parça`,
    description: examples.length
      ? `${name} için katalogdaki yedek parça örneklerini inceleyin. Model yılı ve parça koduyla uyum bilgisi alın.`
      : `${name} için aradığınız yedek parçayı model yılı ve parça koduyla Efe Motor’a sorun. Motosiklet parça gruplarını inceleyin.`,
    alternates: { canonical: modelPath(brand, model) },
  };
}

export default async function ModelPage({ params }: ModelPageProps) {
  const { brand, model } = await getModel(params);
  const name = `${brand.name} ${model}`;
  const examples = exampleParts[brand.slug]?.[model] ?? [];

  return (
    <main id="icerik" className="company-page">
      <div className="shell">
        <nav className="company-crumbs" aria-label="Sayfa yolu">
          <a href="/">Ana sayfa</a><span aria-hidden="true">/</span>
          <a href="/markalar/">Markalar</a><span aria-hidden="true">/</span>
          <a href={`/markalar/${brand.slug}/`}>{brand.name}</a><span aria-hidden="true">/</span>
          <span aria-current="page">{model}</span>
        </nav>
        <header className="company-heading brand-heading model-heading">
          <div>
            <h1>{name} yedek parça</h1>
            <p>
              {examples.length
                ? `Katalogdan seçilen ${examples.length} parça örneğini inceleyin. Bir parça seçtiğinizde o parçanın adıyla WhatsApp görüşmesi başlatabilirsiniz.`
                : `${name} için aradığınız parçayı motosikletinizin bilgileriyle birlikte ekibimize sorabilirsiniz.`}
            </p>
          </div>
          <div className="brand-heading-logo">
            <Image src={`/brands/${brand.slug}.webp`} alt="" width={180} height={92} />
          </div>
        </header>
        <div className="model-content">
          <section className="model-part-list" aria-labelledby="model-parts">
            {examples.length > 0 ? (
              <>
                <h2 id="model-parts">Parça örnekleri</h2>
                <ul>
                  {examples.map(part => (
                    <li key={part}>
                      <span>{part}</span>
                      <a href={whatsappMessageUrl(`Merhaba, ${name} için ${part} hakkında bilgi almak istiyorum.`)}
                        aria-label={`${name} için ${part} hakkında WhatsApp’tan bilgi al`}>
                        Parçayı sor
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <>
                <h2 id="model-parts">Parçayı nasıl tarif edebilirsiniz?</h2>
                <p>Parçanın üzerindeki kodu veya etiketini kontrol edin. Kodu okuyamıyorsanız parçanın genel görünüşünü ve bağlantı noktalarını gösteren fotoğraflar, ekibimizin aradığınız parçayı tanımasına yardımcı olur.</p>
              </>
            )}
            <a className="company-text-link brand-catalog-link" href="/motosiklet-yedek-parca/">Tüm parça gruplarını incele</a>
          </section>
          <aside className="model-support" aria-labelledby="model-enquiry">
            <h2 id="model-enquiry">Parça uyumunu sorun</h2>
            <p>{name} için üretim yılını, motor hacmini ve varsa parça kodunu paylaşın. Aynı modelin farklı yıllarında kullanılan parçalar değişebilir.</p>
            <a className="company-button" href={whatsappMessageUrl(`Merhaba, ${name} için yedek parça uyumunu öğrenmek istiyorum.`)}>
              WhatsApp’tan bilgi al
            </a>
          </aside>
        </div>
      </div>
    </main>
  );
}

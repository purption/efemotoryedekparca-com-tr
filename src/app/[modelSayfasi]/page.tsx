import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { brands, modelLandingSlug, modelPath } from "@/data/brands";
import { whatsappMessageUrl } from "@/data/business";
import modelParts from "@/data/model-parts.json";
import { modelStoreUrl, referencedProductUrl } from "@/data/model-store";
import { siteOrigin } from "@/data/site";
import "../company.css";

type ModelPageProps = { params: Promise<{ modelSayfasi: string }> };

const examplesByModel: Record<string, Record<string, string[]>> = modelParts;
const pages = brands.flatMap(brand => brand.models.map(model => ({
  brand, model, slug: modelLandingSlug(brand, model),
})));

export const dynamicParams = false;

export function generateStaticParams() {
  return pages.map(({ slug }) => ({ modelSayfasi: slug }));
}

async function resolvePage(params: ModelPageProps["params"]) {
  const { modelSayfasi } = await params;
  const entry = pages.find(page => page.slug === modelSayfasi);
  if (!entry) notFound();
  const { brand, model } = entry;
  const name = `${brand.name} ${model}`;
  const isJupiter = brand.slug === "tvs" && model === "Jupiter";
  const examples = examplesByModel[brand.slug][model];
  const description = isJupiter
    ? "TVS Jupiter 110 cc ve 125 cc için kaporta, egzoz, varyatör ve elektrik parçalarını üretici kodlarıyla inceleyin. Efe Motor’un Jupiter koleksiyonunu açın."
    : `${name} yedek parçalarını inceleyin. Efe Motor’un ${model} koleksiyonunda parça fotoğraflarını, teknik ayrıntıları ve model uyumu bilgilerini görüntüleyin.`;
  return { brand, model, name, isJupiter, examples, description };
}

export async function generateMetadata({ params }: ModelPageProps): Promise<Metadata> {
  const { brand, model, name, isJupiter, description } = await resolvePage(params);
  const title = isJupiter ? "TVS Jupiter Yedek Parça – 110cc ve 125cc Modeller" : `${name} Yedek Parça`;
  const url = modelPath(brand, model);
  return {
    title, description, alternates: { canonical: url },
    openGraph: {
      type: "website", locale: "tr_TR", siteName: "Efe Motor Yedek Parça", url, title, description,
      images: isJupiter
        ? [{ url: "/images/jupiter-125-social.webp", width: 1200, height: 630, alt: "TVS Jupiter 125 scooter modeli" }]
        : [{ url: "/images/sport.webp", width: 1760, height: 640, alt: "Efe Motor motosiklet yedek parçaları" }],
    },
  };
}

// Source: the 110 cc front body panel and the 125 cc reference codes appear in the Jupiter collection.
const jupiter110Panel = "Jupiter 110 Euro 5 ön göğüs paneli (K62214801B, metal mavi)";

export default async function ModelLandingPage({ params }: ModelPageProps) {
  const { brand, model, name, isJupiter, examples } = await resolvePage(params);
  const store = modelStoreUrl(brand, model);
  const directProduct = referencedProductUrl(brand, model);
  const parts = isJupiter ? [jupiter110Panel, ...examples] : examples;
  const breadcrumbs = [
    { name: "Ana sayfa", path: "/" },
    { name: "Markalar", path: "/markalar/" },
    { name: brand.name, path: `/markalar/${brand.slug}/` },
    { name: model, path: modelPath(brand, model) },
  ];

  return (
    <main id="icerik" className="company-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((crumb, index) => ({
          "@type": "ListItem", position: index + 1, name: crumb.name, item: siteOrigin + crumb.path,
        })),
      }).replace(/</g, "\\u003c") }} />
      <div className="shell">
        <nav className="company-crumbs" aria-label="Sayfa yolu">
          {breadcrumbs.slice(0, -1).map(crumb => (
            <span className="model-crumb" key={crumb.path}>
              <a href={crumb.path}>{crumb.name}</a><span aria-hidden="true">/</span>
            </span>
          ))}
          <span aria-current="page">{model}</span>
        </nav>
        <header className={`company-heading brand-heading model-heading${isJupiter ? " jupiter-heading" : ""}`}>
          <div>
            <h1>{isJupiter ? "TVS Jupiter Yedek Parça – 110 cc ve 125 cc" : `${name} yedek parça`}</h1>
            <p>{isJupiter
              ? "Jupiter’inizin motor hacmine göre kaporta, aktarma ve elektrik parçalarını inceleyin. Efe Motor mağazasında 110 cc ve 125 cc seçeneklerini aynı koleksiyonda bulabilirsiniz."
              : `${name} için listelenen parçaları inceleyin. Ürün fotoğraflarını ve parça ayrıntılarını Efe Motor mağazasında görebilirsiniz.`}
            </p>
            <a className="company-button model-store-button" href={store}>{model} parçalarını mağazada incele</a>
          </div>
          {isJupiter ? <img className="model-heading-photo" src="/images/jupiter-125-poster.webp"
            srcSet="/images/jupiter-125-poster-sm.webp 760w, /images/jupiter-125-poster.webp 1100w"
            alt="TVS Jupiter 125 Disc modelinin önden ve yandan görünümü" width={1100} height={744}
            sizes="(max-width: 480px) 80vw, (max-width: 720px) 384px, 36vw" /> : <div className="brand-heading-logo">
            <Image src={`/brands/${brand.slug}.webp`} alt="" width={180} height={92} />
          </div>}
        </header>
        <div className="model-content">
          <section className="model-part-list" aria-labelledby="model-parts">
            <h2 id="model-parts">{name} için parça örnekleri</h2>
            {isJupiter && <p>Ön göğüs paneli 110 cc Euro 5 sürümüne aittir. Egzoz, gaz kelebeği, CDI ve arka varyatör örnekleri 125 cc model için listelenir.</p>}
            <ul>
              {parts.map(part => <li key={part}>{part}</li>)}
            </ul>
            <a className="company-text-link brand-catalog-link" href={directProduct ?? store}>
              {directProduct ? `${parts[0]} ürününü mağazada aç` : `Tüm ${model} parçalarını mağazada gör`}
            </a>
          </section>
          <aside className="model-support" aria-labelledby="model-enquiry">
            <h2 id="model-enquiry">{isJupiter ? "Hangi Jupiter sürümü?" : "Model uyumunu kontrol edin"}</h2>
            <p>{isJupiter
              ? "Önce ruhsattaki motor hacmini ve model yılını kontrol edin. Örneğin KL060060 kodlu CDI, Jupiter 125 koleksiyonunda yer alır. Elektronik parça seçerken sökülen ünitenin kodunu ve soketini ürün fotoğrafıyla karşılaştırın."
              : `${name} için parça seçerken motor hacmini ve model yılını ürün açıklamasıyla karşılaştırın. Eski parçanın kodunu veya bağlantı yerlerinin fotoğrafını ekibimize iletebilirsiniz.`}</p>
            <a className="company-button" href={whatsappMessageUrl(`Merhaba, ${name} için parça uyumunu kontrol etmek istiyorum.`)}>Parça uyumunu sor</a>
          </aside>
        </div>
        <a className="company-text-link brand-catalog-link" href={`/markalar/${brand.slug}/`}>Tüm {brand.name} modelleri</a>
      </div>
    </main>
  );
}

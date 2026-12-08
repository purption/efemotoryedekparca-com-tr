import type { MetadataRoute } from "next";
import { brands } from "@/data/brands";
import { categories, categoryPath, partPath } from "@/data/catalog";
import { siteOrigin } from "@/data/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["/", "/motosiklet-yedek-parca/", "/markalar/", "/hakkimizda/", "/iletisim/",
    ...brands.map(brand => `/markalar/${brand.slug}/`),
    ...categories.flatMap(category => [categoryPath(category), ...category.parts.map(part => partPath(category, part))]),
  ];
  return routes.map(path => ({ url: siteOrigin + path }));
}

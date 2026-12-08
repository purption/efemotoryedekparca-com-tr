import type { MetadataRoute } from "next";
import { navigation } from "@/data/navigation";
import { siteOrigin } from "@/data/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return navigation.map(({ href }) => ({ url: siteOrigin + href }));
}

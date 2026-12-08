import { business } from "./business";

export type Brand = {
  name: string;
  slug: string;
  storeHandle: string;
};

// These handles follow the public brand menu at efemotoryedekparca.com.
export const brands: Brand[] = [
  { name: "Mondial", slug: "mondial", storeHandle: "mondial-yedek-parca" },
  { name: "Kuba", slug: "kuba", storeHandle: "kuba-yedek-parca" },
  { name: "RKS", slug: "rks", storeHandle: "rks-yedek-parca" },
  { name: "TVS", slug: "tvs", storeHandle: "tvs-yedek-parca" },
  { name: "Bajaj", slug: "bajaj", storeHandle: "bajaj" },
  { name: "Honda", slug: "honda", storeHandle: "honda-yedek-parca" },
  { name: "Yamaha", slug: "yamaha", storeHandle: "yamaha-yedek-parca" },
  { name: "Arora", slug: "arora", storeHandle: "arora-yedek-parca" },
];

export function brandStoreUrl(brand: Brand) {
  return `${business.storeUrl}/collections/${brand.storeHandle}`;
}

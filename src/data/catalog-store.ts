import { business } from "./business";
import type { Category } from "./catalog";

export function categoryStoreUrl(category: Category) {
  return `${business.storeUrl}/collections/${category.storeHandle}`;
}

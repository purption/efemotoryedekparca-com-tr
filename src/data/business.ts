// Published by Efe Motor at https://efemotoryedekparca.com/pages/hakkimizda.
export const business = {
  name: "Efe Motor Yedek Parça",
  storeUrl: "https://efemotoryedekparca.com",
  phoneDisplay: "+90 553 502 29 16",
  phoneHref: "tel:+905535022916",
  whatsappUrl: "https://wa.me/905535022916",
} as const;

export function whatsappMessageUrl(message: string) {
  return `${business.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

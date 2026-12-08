import type { Brand } from "./brands";
import { business } from "./business";

// Collection handles use the addresses in Efe Motor’s official brand and model menu.
const modelCollections: Record<string, Record<string, string>> = {
  "mondial": {
    "Turismo": "mondial-turismo-50-yedek-parca",
    "Wing": "mondial-wing-50-yedek-parca",
    "Drift L": "mondial-drift-l-125-yedek-parca",
    "MH Drift": "mondial-mh-drift-125-yedek-parca",
    "Z-One Serisi": "mondial-z-one-yedek-parca-150cc-180cc",
    "Revival": "mondial-revival-50-yedek-parca",
    "Ritmica": "mondial-ritmica-110-yedek-parca",
    "Fury": "mondial-fury-110i-yedek-parca",
    "KH": "mondial-kh-100-yedek-parca",
    "SFC": "mondial-sfc-yedek-parca",
    "AGK": "mondial-agk-yedek-parca",
    "UAG": "mondial-uag-yedek-parca",
    "X-Treme Maxx": "mondial-x-treme-maxx-yedek-parca",
    "Loyal": "mondial-loyal-50-100-yedek-parca",
    "Mash": "mondial-mash-yedek-parca",
    "MG Superboy": "mondial-mg-serisi-yedek-parca",
    "BeeStreet": "mondial-beestreet-50-yedek-parca",
    "KT": "mondial-kt-125-yedek-parca",
    "Lavinia": "mondial-lavinia-125-yedek-parca",
    "NT Turkuaz": "mondial-nt-turkuaz-yedek-parca-100cc-125cc",
    "MR Vulture": "mondial-mr-vulture-150cc-yedek-parca",
    "HS": "mondial-hs-150-yedek-parca",
    "RS": "mondial-rs-151-yedek-parca",
    "RT": "mondial-rt-yedek-parca-100cc-150cc",
    "ZNU": "mondial-znu-yedek-parca",
    "ZNX": "mondial-znx-150-yedek-parca",
    "Eagle": "mondial-eagle-50-yedek-parca",
    "TAB": "mondial-tab-50-yedek-parca",
    "Hyena": "mondial-hyena-yedek-parca"
  },
  "kuba": {
    "TK 03": "kuba-tk-03-yedek-parca",
    "Ege": "kuba-ege-50-yedek-parca",
    "Bluebird": "kuba-bluebird-50-yedek-parca",
    "Blueberry": "kuba-blueberry-50-yedek-parca",
    "CG": "kuba-cg-yedek-parca",
    "Çıta": "kuba-cita-yedek-parca",
    "Space": "kuba-space-50-yedek-parca",
    "Twister": "kuba-twister-50-yedek-parca",
    "Trendy": "kuba-trendy-50-yedek-parca",
    "Fighter": "kuba-fighter-50-yedek-parca",
    "Valentino": "kuba-valentino-50cc-yedek-parca",
    "City Go": "kuba-city-go-50cc-yedek-parca",
    "Newton": "kuba-newton-50-yedek-parca",
    "VN50 Pro": "kuba-vn50-pro-yedek-parca",
    "Dragon": "kuba-dragon-50-yedek-parca"
  },
  "rks": {
    "125 R": "rks-125-r-yedek-parca",
    "Sniper": "rks-sniper-pro-yedek-parca",
    "Spontini": "rks-spontini-yedek-parca",
    "Blazer": "rks-blazer-50-yedek-parca",
    "Newlight": "rks-newlight-yedek-parca",
    "Azure": "rks-azure-yedek-parca",
    "Bitter": "rks-bitter-yedek-parca",
    "Siesta": "rks-siesta-yedek-parca",
    "Rico": "rks-rico-yedek-parca",
    "Pollo": "rks-pollo-yedek-parca",
    "Bolero": "rks-bolero-yedek-parca",
    "Dark Blue": "rks-dark-blue-yedek-parca"
  },
  "tvs": {
    "Jupiter": "tvs-jupiter-125cc-yedek-parca-110cc",
    "Wego": "tvs-wego-110cc-yedek-parca",
    "Ntorq": "tvs-ntorq-yedek-parca",
    "Apache RTR": "tvs-apache-rtr-200-yedek-parca",
    "Raider": "tvs-raider-125-yedek-parca"
  },
  "bajaj": {
    "Dominar": "bajaj-dominar-400cc-250cc-yedek-parca",
    "Pulsar NS 200": "bajaj-pulsar-ns-200-yedek-parca",
    "Pulsar RS 200": "bajaj-pulsar-rs-200-yedek-parca",
    "Pulsar N 250": "bajaj-pulsar-n-250-yedek-parca",
    "Pulsar F 250": "bajaj-pulsar-f-250-yedek-parca"
  },
  "honda": {
    "PCX": "honda-pcx-125-yedek-parca",
    "Dio": "honda-dio-110cc-yedek-parca",
    "Spacy": "honda-spacy-yedek-parca-ve-spacy-alpha",
    "CBF": "honda-cbf-150-yedek-parca",
    "Activa": "honda-activa-100cc-yedek-parca-125cc",
    "Beat": "honda-beat-yedek-parca",
    "Fizy": "honda-fizy-125-yedek-parca",
    "Dylan": "honda-dylan-yedek-parca",
    "CG Serisi": "honda-cgl-125-yedek-parca",
    "Titan": "honda-titan-yedek-parca"
  },
  "yamaha": {
    "YBR": "yamaha-ybr-yedek-parca",
    "Crypton": "yamaha-crypton-yedek-parca",
    "BWS": "yamaha-bws-yedek-parca",
    "Cygnus": "yamaha-cygnus-yedek-parca"
  },
  "arora": {
    "Kasırga": "arora-kasirga-50cc-yedek-parca",
    "Cappucino": "arora-cappucino-50-125-yedek-parca",
    "Special Alfa": "arora-special-alfa-yedek-parca",
    "Quantum": "arora-quantum-50-yedek-parca",
    "Freedom": "arora-freedom-50-yedek-parca"
  }
};

export function modelStoreUrl(brand: Brand, model: string) {
  const handle = modelCollections[brand.slug]?.[model];
  if (!handle) throw new Error(`Mağaza koleksiyonu eksik: ${brand.name} ${model}`);
  return `${business.storeUrl}/collections/${handle}`;
}

// These two model collections may be empty. The product listings name the model explicitly.
const referencedProducts: Record<string, string> = {
  "mondial/AGK": "mondial-125-agk-kilometre-teli-vitesli-motor",
  "arora/Quantum": "kuba-fighter-krank-80cc-arora-quantum-50-arora-freedom-50-uyumlu",
};

export function referencedProductUrl(brand: Brand, model: string) {
  const handle = referencedProducts[`${brand.slug}/${model}`];
  return handle ? `${business.storeUrl}/products/${handle}` : undefined;
}

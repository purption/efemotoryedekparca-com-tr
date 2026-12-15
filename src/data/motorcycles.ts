import { business } from "./business";

export type Motorcycle = {
  slug: string;
  brand: string;
  name: string;
  url: string;
  image: string;
};

// Model order and collection handles follow the public Efe Motor brand menu.
function motorcycle(brand: string, slug: string, name: string, handle: string): Motorcycle {
  return {
    brand, slug, name,
    url: `${business.storeUrl}/collections/${handle}`,
    image: `/models/${slug}.webp`,
  };
}

export const motorcycles: Motorcycle[] = [
  motorcycle("mondial", "mondial-turismo", "Mondial Turismo", "mondial-turismo-50-yedek-parca"),
  motorcycle("mondial", "mondial-wing", "Mondial Wing", "mondial-wing-50-yedek-parca"),
  motorcycle("mondial", "mondial-drift-l", "Mondial Drift L", "mondial-drift-l-125-yedek-parca"),
  motorcycle("mondial", "mondial-mh-drift", "Mondial MH Drift", "mondial-mh-drift-125-yedek-parca"),
  motorcycle("mondial", "mondial-z-one-serisi", "Mondial Z-One Serisi", "mondial-z-one-yedek-parca-150cc-180cc"),
  motorcycle("mondial", "mondial-revival", "Mondial Revival", "mondial-revival-50-yedek-parca"),
  motorcycle("mondial", "mondial-ritmica", "Mondial Ritmica", "mondial-ritmica-110-yedek-parca"),
  motorcycle("mondial", "mondial-fury", "Mondial Fury", "mondial-fury-110i-yedek-parca"),
  motorcycle("mondial", "mondial-kh", "Mondial KH", "mondial-kh-100-yedek-parca"),
  motorcycle("mondial", "mondial-sfc", "Mondial SFC", "mondial-sfc-yedek-parca"),
  motorcycle("mondial", "mondial-agk", "Mondial AGK", "mondial-agk-yedek-parca"),
  motorcycle("mondial", "mondial-uag", "Mondial UAG", "mondial-uag-yedek-parca"),
  motorcycle("mondial", "mondial-x-treme-maxx", "Mondial X-Treme Maxx", "mondial-x-treme-maxx-yedek-parca"),
  motorcycle("mondial", "mondial-loyal", "Mondial Loyal", "mondial-loyal-50-100-yedek-parca"),
  motorcycle("mondial", "mondial-mash", "Mondial Mash", "mondial-mash-yedek-parca"),
  motorcycle("mondial", "mondial-mg-superboy", "Mondial MG Superboy", "mondial-mg-serisi-yedek-parca"),
  motorcycle("mondial", "mondial-beestreet", "Mondial BeeStreet", "mondial-beestreet-50-yedek-parca"),
  motorcycle("mondial", "mondial-kt", "Mondial KT", "mondial-kt-125-yedek-parca"),
  motorcycle("mondial", "mondial-lavinia", "Mondial Lavinia", "mondial-lavinia-125-yedek-parca"),
  motorcycle("mondial", "mondial-nt-turkuaz", "Mondial NT Turkuaz", "mondial-nt-turkuaz-yedek-parca-100cc-125cc"),
  motorcycle("mondial", "mondial-mr-vulture", "Mondial MR Vulture", "mondial-mr-vulture-150cc-yedek-parca"),
  motorcycle("mondial", "mondial-hs", "Mondial HS", "mondial-hs-150-yedek-parca"),
  motorcycle("mondial", "mondial-rs", "Mondial RS", "mondial-rs-151-yedek-parca"),
  motorcycle("mondial", "mondial-rt", "Mondial RT", "mondial-rt-yedek-parca-100cc-150cc"),
  motorcycle("mondial", "mondial-znu", "Mondial ZNU", "mondial-znu-yedek-parca"),
  motorcycle("mondial", "mondial-znx", "Mondial ZNX", "mondial-znx-150-yedek-parca"),
  motorcycle("mondial", "mondial-eagle", "Mondial Eagle", "mondial-eagle-50-yedek-parca"),
  motorcycle("mondial", "mondial-tab", "Mondial TAB", "mondial-tab-50-yedek-parca"),
  motorcycle("mondial", "mondial-hyena", "Mondial Hyena", "mondial-hyena-yedek-parca"),

  motorcycle("kuba", "kuba-tk-03", "Kuba TK 03", "kuba-tk-03-yedek-parca"),
  motorcycle("kuba", "kuba-ege", "Kuba Ege", "kuba-ege-50-yedek-parca"),
  motorcycle("kuba", "kuba-bluebird", "Kuba Bluebird", "kuba-bluebird-50-yedek-parca"),
  motorcycle("kuba", "kuba-blueberry", "Kuba Blueberry", "kuba-blueberry-50-yedek-parca"),
  motorcycle("kuba", "kuba-cg", "Kuba CG", "kuba-cg-yedek-parca"),
  motorcycle("kuba", "kuba-cita", "Kuba Çıta", "kuba-cita-yedek-parca"),
  motorcycle("kuba", "kuba-space", "Kuba Space", "kuba-space-50-yedek-parca"),
  motorcycle("kuba", "kuba-twister", "Kuba Twister", "kuba-twister-50-yedek-parca"),
  motorcycle("kuba", "kuba-trendy", "Kuba Trendy", "kuba-trendy-50-yedek-parca"),
  motorcycle("kuba", "kuba-fighter", "Kuba Fighter", "kuba-fighter-50-yedek-parca"),
  motorcycle("kuba", "kuba-valentino", "Kuba Valentino", "kuba-valentino-50cc-yedek-parca"),
  motorcycle("kuba", "kuba-city-go", "Kuba City Go", "kuba-city-go-50cc-yedek-parca"),
  motorcycle("kuba", "kuba-newton", "Kuba Newton", "kuba-newton-50-yedek-parca"),
  motorcycle("kuba", "kuba-vn50-pro", "Kuba VN50 Pro", "kuba-vn50-pro-yedek-parca"),
  motorcycle("kuba", "kuba-dragon", "Kuba Dragon", "kuba-dragon-50-yedek-parca"),

  motorcycle("rks", "rks-125-r", "RKS 125 R", "rks-125-r-yedek-parca"),
  motorcycle("rks", "rks-sniper", "RKS Sniper", "rks-sniper-pro-yedek-parca"),
  motorcycle("rks", "rks-spontini", "RKS Spontini", "rks-spontini-yedek-parca"),
  motorcycle("rks", "rks-blazer", "RKS Blazer", "rks-blazer-50-yedek-parca"),
  motorcycle("rks", "rks-newlight", "RKS Newlight", "rks-newlight-yedek-parca"),
  motorcycle("rks", "rks-azure", "RKS Azure", "rks-azure-yedek-parca"),
  motorcycle("rks", "rks-bitter", "RKS Bitter", "rks-bitter-yedek-parca"),
  motorcycle("rks", "rks-siesta", "RKS Siesta", "rks-siesta-yedek-parca"),
  motorcycle("rks", "rks-rico", "RKS Rico", "rks-rico-yedek-parca"),
  motorcycle("rks", "rks-pollo", "RKS Pollo", "rks-pollo-yedek-parca"),
  motorcycle("rks", "rks-bolero", "RKS Bolero", "rks-bolero-yedek-parca"),
  motorcycle("rks", "rks-dark-blue", "RKS Dark Blue", "rks-dark-blue-yedek-parca"),

  motorcycle("tvs", "tvs-jupiter", "TVS Jupiter", "tvs-jupiter-125cc-yedek-parca-110cc"),
  motorcycle("tvs", "tvs-wego", "TVS Wego", "tvs-wego-110cc-yedek-parca"),
  motorcycle("tvs", "tvs-ntorq", "TVS Ntorq", "tvs-ntorq-yedek-parca"),
  motorcycle("tvs", "tvs-apache-rtr", "TVS Apache RTR", "tvs-apache-rtr-200-yedek-parca"),
  motorcycle("tvs", "tvs-raider", "TVS Raider", "tvs-raider-125-yedek-parca"),

  motorcycle("bajaj", "bajaj-dominar", "Bajaj Dominar", "bajaj-dominar-400cc-250cc-yedek-parca"),
  motorcycle("bajaj", "bajaj-pulsar-ns-200", "Bajaj Pulsar NS 200", "bajaj-pulsar-ns-200-yedek-parca"),
  motorcycle("bajaj", "bajaj-pulsar-rs-200", "Bajaj Pulsar RS 200", "bajaj-pulsar-rs-200-yedek-parca"),
  motorcycle("bajaj", "bajaj-pulsar-n-250", "Bajaj Pulsar N 250", "bajaj-pulsar-n-250-yedek-parca"),
  motorcycle("bajaj", "bajaj-pulsar-f-250", "Bajaj Pulsar F 250", "bajaj-pulsar-f-250-yedek-parca"),

  motorcycle("honda", "honda-pcx", "Honda PCX", "honda-pcx-125-yedek-parca"),
  motorcycle("honda", "honda-dio", "Honda Dio", "honda-dio-110cc-yedek-parca"),
  motorcycle("honda", "honda-spacy", "Honda Spacy", "honda-spacy-yedek-parca-ve-spacy-alpha"),
  motorcycle("honda", "honda-cbf", "Honda CBF", "honda-cbf-150-yedek-parca"),
  motorcycle("honda", "honda-activa", "Honda Activa", "honda-activa-100cc-yedek-parca-125cc"),
  motorcycle("honda", "honda-beat", "Honda Beat", "honda-beat-yedek-parca"),
  motorcycle("honda", "honda-fizy", "Honda Fizy", "honda-fizy-125-yedek-parca"),
  motorcycle("honda", "honda-dylan", "Honda Dylan", "honda-dylan-yedek-parca"),
  motorcycle("honda", "honda-cg-serisi", "Honda CG Serisi", "honda-cgl-125-yedek-parca"),
  motorcycle("honda", "honda-titan", "Honda Titan", "honda-titan-yedek-parca"),

  motorcycle("yamaha", "yamaha-ybr", "Yamaha YBR", "yamaha-ybr-yedek-parca"),
  motorcycle("yamaha", "yamaha-crypton", "Yamaha Crypton", "yamaha-crypton-yedek-parca"),
  motorcycle("yamaha", "yamaha-bws", "Yamaha BWS", "yamaha-bws-yedek-parca"),
  motorcycle("yamaha", "yamaha-cygnus", "Yamaha Cygnus", "yamaha-cygnus-yedek-parca"),

  motorcycle("arora", "arora-kasirga", "Arora Kasırga", "arora-kasirga-50cc-yedek-parca"),
  motorcycle("arora", "arora-cappucino", "Arora Cappucino", "arora-cappucino-50-125-yedek-parca"),
  motorcycle("arora", "arora-special-alfa", "Arora Special Alfa", "arora-special-alfa-yedek-parca"),
  motorcycle("arora", "arora-quantum", "Arora Quantum", "arora-quantum-50-yedek-parca"),
  motorcycle("arora", "arora-freedom", "Arora Freedom", "arora-freedom-50-yedek-parca"),
];

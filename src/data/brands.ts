export type Brand = {
  slug: string;
  name: string;
  models: string[];
};

// Model and series names follow the brand menu at https://efemotoryedekparca.com/.
export const brands: Brand[] = [
  {
    slug: "mondial",
    name: "Mondial",
    models: [
      "Turismo", "Wing", "Drift L", "MH Drift", "Z-One Serisi", "Revival", "Ritmica",
      "Fury", "KH", "SFC", "AGK", "UAG", "X-Treme Maxx", "Loyal", "Mash", "MG Superboy",
      "BeeStreet", "KT", "Lavinia", "NT Turkuaz", "MR Vulture", "HS", "RS", "RT",
      "ZNU", "ZNX", "Eagle", "TAB", "Hyena",
    ],
  },
  {
    slug: "kuba",
    name: "Kuba",
    models: [
      "TK 03", "Ege", "Bluebird", "Blueberry", "CG", "Çıta", "Space", "Twister",
      "Trendy", "Fighter", "Valentino", "City Go", "Newton", "VN50 Pro", "Dragon",
    ],
  },
  {
    slug: "rks",
    name: "RKS",
    models: [
      "125 R", "Sniper", "Spontini", "Blazer", "Newlight", "Azure", "Bitter", "Siesta",
      "Rico", "Pollo", "Bolero", "Dark Blue",
    ],
  },
  {
    slug: "tvs",
    name: "TVS",
    models: ["Jupiter", "Wego", "Ntorq", "Apache RTR", "Raider"],
  },
  {
    slug: "bajaj",
    name: "Bajaj",
    models: ["Dominar", "Pulsar NS 200", "Pulsar RS 200", "Pulsar N 250", "Pulsar F 250"],
  },
  {
    slug: "honda",
    name: "Honda",
    models: ["PCX", "Dio", "Spacy", "CBF", "Activa", "Beat", "Fizy", "Dylan", "CG Serisi", "Titan"],
  },
  {
    slug: "yamaha",
    name: "Yamaha",
    models: ["YBR", "Crypton", "BWS", "Cygnus"],
  },
  {
    slug: "arora",
    name: "Arora",
    models: ["Kasırga", "Cappucino", "Special Alfa", "Quantum", "Freedom"],
  },
];

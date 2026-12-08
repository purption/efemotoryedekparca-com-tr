import { business } from "./business";
import type { Category, Part } from "./catalog";

type StoreCollection = { handle: string; parts: Record<string, string> };

// Handles follow the public Efe Motor motorcycle parts menu, including its encoded URLs.
const collections: Record<string, StoreCollection> = {
  "motor-aksamlari": {
    "handle": "motosiklet-motor-aksami",
    "parts": {
      "silindirler": "motosiklet-silindirler",
      "silindir-ust-kapaklari": "motosiklet-silindir-ust-kapaklari",
      "kranklar-ve-parcalari": "motosiklet-kranklar-ve-parcalari",
      "piston-ve-segmanlar": "motosiklet-piston-ve-segmanlar",
      "karterler-ve-kapaklari": "motosiklet-karter-ve-kapaklari",
      "kulbutor-ve-piyano-grubu": "motosiklet-kulbutor-piyano-grubu",
      "motor-askilari": "motosiklet-motor-askilari",
      "yag-pompasi-ve-dislileri": "motosiklet-yag-pompasi-ve-dislileri",
      "subap-takimlari": "motosiklet-subap-takimlari",
      "sanziman-disli-setleri": "motosiklet-sanziman-disli-setleri",
      "vites-milleri": "motosiklet-vites-milleri",
      "debriyaj-balatalari": "motosiklet-debriyaj-balatalari",
      "debriyaj-baskilari": "motosiklet-debriyaj-baskilari",
      "debriyaj-gobekleri": "motosiklet-debriyaj-gobekleri",
      "debriyaj-dis-taslari": "motosiklet-debriyaj-dis-taslari",
      "debriyaj-ara-saclari": "motosiklet-debriyaj-ara-saclari",
      "on-varyatorler": "motosiklet-on-varyator-ve-parcalari",
      "arka-varyatorler": "motosiklet-arka-varyatorler",
      "varyator-agirliklari-baga": "motosiklet-agirlik-setleri-varyator-burclari",
      "kavrama-tablalari": "motosiklet-kavrama-tablalari",
      "vites-hilalleri-ve-tamburlari": "motosiklet-vites-hilal-ve-tamburlari",
      "rulmanlar": "motosiklet-rulmanlari",
      "yag-cubuklari-ve-suzgecleri": "motosiklet-yag-cubuklari-ve-suzgecler",
      "keceler": "motosiklet-keceler"
    }
  },
  "fren-grubu": {
    "handle": "motosiklet-fren-grubu",
    "parts": {
      "fren-balatalari": "motosiklet-fren-balatalari",
      "disk-fren-balatalari": "motosiklet-disk-fren-balatalari",
      "arka-fren-cubuklari": "motosiklet-arka-fren-cubuklari",
      "on-ve-arka-kampanalar": "motosiklet-on-ve-arka-kampanalar",
      "fren-levyeleri": "motosiklet-fren-levyeleri",
      "fren-merkezleri": "motosiklet-fren-merkezleri",
      "on-fren-diskleri": "motosiklet-fren-diskleri",
      "fren-kaliper-takimlari": "motosiklet-fren-kaliper-takimlari",
      "hidrolik-pompa-ve-hortumlari": "motosiklet-hidrolik-pompa-ve-hortumlari"
    }
  },
  "zincir-ve-disli": {
    "handle": "motosiklet-zincir-ve-disli-grubu",
    "parts": {
      "zincirler": "motosiklet-zincirler",
      "zincir-disli-setleri": "motosiklet-zincir-disli-setleri",
      "on-zincir-dislileri": "motosiklet-on-zincir-dislileri",
      "arka-zincir-dislileri": "motosiklet-arka-zincir-dislileri",
      "disli-baglanti-aksamlari": "motosiklet-disli-baglanti-aksamlari",
      "zincir-gergileri-ve-kilitleri": "motosiklet-zincir-gergi-ve-kilitleri",
      "on-disli-kapaklari": "motosiklet-on-disli-kapaklari"
    }
  },
  "elektrik-aksami": {
    "handle": "motosiklet-elektrik-aksami",
    "parts": {
      "elektrik-tesisatlari": "motosiklet-elektrik-tesisatlari",
      "cdi-ve-ecu-beyinler": "motosiklet-cdi-ve-ecu-beyinler",
      "regulatorler-konjektorler": "motosiklet-regulatorleri-konjektorler",
      "statorler": "motosiklet-stator-ve-fanlari",
      "sensorler-ve-musurler": "motosiklet-sensor-ve-musurleri",
      "oksijen-sensorleri": "motosiklet-oksijen-sensoru",
      "manyetolar-rotorlar": "motosiklet-manyetolari-rotorlar",
      "kontak-kilit-setleri": "motosiklet-kontak-kilit-setleri",
      "roleler": "motosiklet-roleleri",
      "dis-bobinler": "motosiklet-dis-bobinler",
      "kornalar": "motosiklet-kornalari",
      "flasorler": "motosiklet-flasorler",
      "kablolar-ve-sigortalar": "motosiklet-sigortalari-ve-kablolari"
    }
  },
  "dis-aksam-ve-grenaj": {
    "handle": "motosiklet-dis-aksam-grenaj-yedek-parcalari",
    "parts": {
      "kaporta-setleri": "motosiklet-kaporta-setleri",
      "on-camurluklar": "motosiklet-on-camurluklar",
      "arka-camurluklar": "motosiklet-arka-camurluklar",
      "far-panelleri": "motosiklet-far-panelleri",
      "yan-kapaklar": "motosiklet-yan-kapaklar",
      "depo-yan-kapaklari": "motosiklet-depo-yan-kapaklar",
      "ayna-takimlari": "motosiklet-ayna-takimlari",
      "portbagajlar": "motosiklet-portbagajlar",
      "siperlik-camlari": "motosiklet-siperlik-camlari",
      "on-amortisorler": "motosiklet-on-amortisor-ve-parcalari",
      "arka-amortisorler": "motosiklet-arka-amortisorler-ve-aksamlari",
      "seleler-ve-aksamlari": "motosiklet-seleler-ve-aksamlari"
    }
  },
  "aydinlatma-grubu": {
    "handle": "motosiklet-aydinlatma-grubu",
    "parts": {
      "on-farlar": "motosiklet-on-farlar",
      "stop-lambalari": "motosiklet-arka-stoplar",
      "sinyaller-ve-camlari": "motosiklet-sinyaller-ve-camlari",
      "ampuller": "motosiklet-ampulleri",
      "led-aydinlatma": "motosiklet-led-urunler"
    }
  },
  "yakit-sistemleri": {
    "handle": "motosiklet-yakit-sistemleri",
    "parts": {
      "karburator-ve-aksamlari": "motosiklet-karburator-ve-aksamlari",
      "gaz-kelebekleri": "motosiklet-gaz-kelebekleri",
      "enjektorler": "motosiklet-enjektorleri",
      "benzin-pompalari": "motosiklet-benzin-pompasi",
      "benzin-musluklari": "motosiklet-benzin-musluklari",
      "benzin-filtreleri": "motosiklet-benzin-filtreleri",
      "emme-manifoldlari": "motosiklet-emme-manifoldlari"
    }
  },
  "teker-grubu": {
    "handle": "motosiklet-teker-grubu",
    "parts": {
      "on-ve-arka-jantlar": "motosiklet-on-ve-arka-jantlar",
      "ic-lastikler": "motosiklet-i%CC%87c-lastikleri",
      "teker-milleri-ve-siboplar": "motosiklet-teker-mili-ve-siboplari",
      "on-gobekler": "motosiklet-on-gobekler",
      "arka-gobekler": "motosiklet-arka-gobekler",
      "jant-telleri": "motosiklet-jant-telleri",
      "salincaklar-ve-mafsallar": "motosiklet-arka-mafsal-mil-takoz",
      "kaplin-lastikleri": "motosiklet-arka-disli-lastikleri"
    }
  },
  "mars-grubu": {
    "handle": "motosiklet-mars-grubu",
    "parts": {
      "mars-motorlari": "motosiklet-mars-motorlari",
      "mars-otomatikleri": "motosiklet-mars-otomatigi",
      "mars-dislileri": "motosiklet-mars-dislileri",
      "mars-milleri": "motosiklet-mars-milleri",
      "mars-rubleleri": "motosiklet-mars-rublesi"
    }
  },
  "egzoz-grubu": {
    "handle": "motosiklet-egzoz-grubu",
    "parts": {
      "egzozlar": "motosiklet-egzozlari",
      "egzoz-muhafazalari": "motosiklet-egzoz-muhafazalari",
      "egzoz-borulari": "motosiklet-egzoz-borulari",
      "emisyon-parcalari": "motosiklet-emisyon-parcalari",
      "egzoz-baglanti-parcalari": "motosiklet-egzoz-baglanti-parcalari"
    }
  },
  "tel-grubu": {
    "handle": "motosiklet-tel-grubu",
    "parts": {
      "gaz-telleri": "motosiklet-gaz-telleri",
      "fren-telleri": "motosiklet-fren-telleri",
      "debriyaj-telleri": "motosiklet-debriyaj-telleri",
      "kilometre-telleri": "motosiklet-kilometre-telleri",
      "devir-telleri": "motosiklet-devir-telleri",
      "jikle-telleri": "motosiklet-jikle-telleri"
    }
  },
  "benzin-depo-grubu": {
    "handle": "motosiklet-benzin-depo-grubu",
    "parts": {
      "benzin-depolari": "motosiklet-benzin-depolari",
      "depo-samandiralari": "motosiklet-depo-samandiralari",
      "benzin-hortumlari": "motosiklet-benzin-hortumlari",
      "benzin-depo-kapaklari": "motosiklet-benzin-depo-kapaklari"
    }
  },
  "eksantrik-grubu": {
    "handle": "motosiklet-eksantrik-grubu",
    "parts": {
      "eksantrik-zincirleri": "motosiklet-eksantrik-zincirleri",
      "eksantrik-milleri": "motosiklet-eksantrik-milleri",
      "eksantrik-dislileri": "motosiklet-eksantrik-dislileri"
    }
  },
  "kayislar": {
    "handle": "motosiklet-kayislari",
    "parts": {
      "varyator-kayislari": "motosiklet-kayislari"
    }
  },
  "filtre-grubu": {
    "handle": "motosiklet-hava-filtreleri-ve-elemanlari",
    "parts": {
      "hava-filtreleri": "motosiklet-hava-filtreleri-ve-elemanlari"
    }
  },
  "conta-grubu": {
    "handle": "motosiklet-conta-grubu",
    "parts": {
      "conta-takimlari": "motosiklet-conta-grubu"
    }
  },
  "kilometre-saatleri": {
    "handle": "motosiklet-kilometre-saatleri-gosterge-panolari",
    "parts": {
      "gosterge-panolari": "motosiklet-kilometre-saatleri-gosterge-panolari"
    }
  },
  "bujiler": {
    "handle": "motosiklet-bujiler-ve-basliklari",
    "parts": {
      "atesleme-bujileri": "motosiklet-bujiler-ve-basliklari",
      "buji-basliklari": "motosiklet-bujiler-ve-basliklari"
    }
  },
  "akuler": {
    "handle": "motosiklet-akuleri",
    "parts": {
      "motosiklet-akuleri": "motosiklet-akuleri"
    }
  }
};

function productSearch(term: string) {
  const query = new URLSearchParams({ type: "product", q: term });
  return `${business.storeUrl}/search?${query}`;
}

export function categoryStoreUrl(category: Category) {
  const handle = collections[category.slug]?.handle;
  return handle ? `${business.storeUrl}/collections/${handle}` : productSearch(category.name);
}

export function partStoreUrl(category: Category, part: Part) {
  const handle = collections[category.slug]?.parts[part.slug];
  return handle ? `${business.storeUrl}/collections/${handle}` : productSearch(part.name);
}

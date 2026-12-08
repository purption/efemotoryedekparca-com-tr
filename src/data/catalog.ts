export const catalogPath = "/motosiklet-yedek-parca";

export type Category = {
  slug: string;
  name: string;
  description: string;
  storeHandle: string;
  image?: string;
};

// These handles follow the public motorcycle parts menu at efemotoryedekparca.com.
export const categories: Category[] = [
  {
    slug: "motor-aksamlari", name: "Motor Aksamları", image: "/images/motor.webp",
    description: "Silindir, piston, krank ve debriyaj parçaları.", storeHandle: "motosiklet-motor-aksami",
  },
  {
    slug: "fren-grubu", name: "Fren Grubu", image: "/images/fren.webp",
    description: "Diskler, balatalar, kaliperler ve fren merkezleri.", storeHandle: "motosiklet-fren-grubu",
  },
  {
    slug: "zincir-ve-disli", name: "Zincir ve Dişli", image: "/images/zincir.webp",
    description: "Aktarma zincirleri, dişli setleri ve gergi parçaları.", storeHandle: "motosiklet-zincir-ve-disli-grubu",
  },
  {
    slug: "elektrik-aksami", name: "Elektrik Aksamı", image: "/images/elektrik.webp",
    description: "Statörler, regülatörler, sensörler ve tesisat parçaları.", storeHandle: "motosiklet-elektrik-aksami",
  },
  {
    slug: "dis-aksam-ve-grenaj", name: "Dış Aksam ve Grenaj",
    description: "Kaporta panelleri, çamurluklar, aynalar ve gövde bağlantıları.", storeHandle: "motosiklet-dis-aksam-grenaj-yedek-parcalari",
  },
  {
    slug: "aydinlatma-grubu", name: "Aydınlatma Grubu",
    description: "Ön far, arka stop, sinyal ve ampul grupları.", storeHandle: "motosiklet-aydinlatma-grubu",
  },
  {
    slug: "yakit-sistemleri", name: "Yakıt Sistemleri",
    description: "Karbüratörler, enjektörler ve yakıt besleme parçaları.", storeHandle: "motosiklet-yakit-sistemleri",
  },
  {
    slug: "teker-grubu", name: "Teker Grubu",
    description: "Jantlar, iç lastikler, miller ve teker göbekleri.", storeHandle: "motosiklet-teker-grubu",
  },
  {
    slug: "mars-grubu", name: "Marş Grubu",
    description: "Marş motorları, otomatikler, dişliler ve rubleler.", storeHandle: "motosiklet-mars-grubu",
  },
  {
    slug: "egzoz-grubu", name: "Egzoz Grubu",
    description: "Egzozlar, borular, muhafazalar ve bağlantı elemanları.", storeHandle: "motosiklet-egzoz-grubu",
  },
  {
    slug: "tel-grubu", name: "Tel Grubu",
    description: "Gaz, fren, debriyaj ve gösterge telleri.", storeHandle: "motosiklet-tel-grubu",
  },
  {
    slug: "benzin-depo-grubu", name: "Benzin Depo Grubu",
    description: "Yakıt depoları, depo kapakları, hortumlar ve şamandıralar.", storeHandle: "motosiklet-benzin-depo-grubu",
  },
  {
    slug: "eksantrik-grubu", name: "Eksantrik Grubu",
    description: "Eksantrik milleri, zamanlama zincirleri ve dişlileri.", storeHandle: "motosiklet-eksantrik-grubu",
  },
  {
    slug: "kayislar", name: "Kayışlar",
    description: "Scooter aktarma sistemleri için varyatör kayışları.", storeHandle: "motosiklet-kayislari",
  },
  {
    slug: "filtre-grubu", name: "Filtre Grubu",
    description: "Motorun hava girişinde kullanılan filtre elemanları.", storeHandle: "motosiklet-hava-filtreleri-ve-elemanlari",
  },
  {
    slug: "conta-grubu", name: "Conta Grubu",
    description: "Motor bloğu ve kapaklar için conta takımları.", storeHandle: "motosiklet-conta-grubu",
  },
  {
    slug: "kilometre-saatleri", name: "Kilometre Saatleri",
    description: "Motosiklet hız göstergeleri ve gösterge panoları.", storeHandle: "motosiklet-kilometre-saatleri-gosterge-panolari",
  },
  {
    slug: "bujiler", name: "Bujiler",
    description: "Ateşleme sistemi için buji ve buji başlıkları.", storeHandle: "motosiklet-bujiler-ve-basliklari",
  },
  {
    slug: "akuler", name: "Aküler",
    description: "Motosiklet elektrik sistemine uygun akü tipleri.", storeHandle: "motosiklet-akuleri",
  },
];

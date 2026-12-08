export type Part = {
  slug: string;
  name: string;
  description: string;
  examples?: string[];
};

export type Category = {
  slug: string;
  name: string;
  description: string;
  image?: string;
  parts: Part[];
};

export const catalogPath = "/motosiklet-yedek-parca";

export function categoryPath(category: Category) {
  return `${catalogPath}/${category.slug}/`;
}

export function partPath(category: Category, part: Part) {
  return `${categoryPath(category)}${part.slug}/`;
}

export function normalizeText(value: string) {
  return value.toLocaleLowerCase("tr").replace(/ı/g, "i")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function parts(entries: [name: string, description: string, examples?: string[]][]): Part[] {
  return entries.map(([name, description, examples]) => ({
    slug: normalizeText(name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    name, description, examples,
  }));
}

// Category names and model references follow the motorcycle collections at efemotoryedekparca.com.
export const categories: Category[] = [
  {
    slug: "motor-aksamlari", name: "Motor Aksamları", image: "/images/motor.webp",
    description: "Silindir, piston, krank ve debriyaj parçaları.",
    parts: parts([
      ["Silindirler", "Silindir kitleri motor bloğuna ve piston ölçüsüne göre ayrılır. Motor kodu, silindir çapı ve piston pimi ölçüsü parçayı belirlemeye yardımcı olur.", ["Yamaha BWS 100 silindir", "Bajaj Pulsar N 250 silindir seti · 36JR0072", "Arora Freedom 125 silindir"]],
      ["Silindir Üst Kapakları", "Subap yerleşimi, emme ve egzoz bağlantıları motor serisine göre değişir. Üst kapaktaki döküm kodu benzer kapakları ayırt etmeye yardımcı olur."],
      ["Kranklar ve Parçaları", "Krank mili, biyel ve yatakları motorun alt bloğunda birlikte çalışır. Motor koduyla birlikte eski krankın uç yapısı ve biyel ölçüsü incelenir."],
      ["Piston ve Segmanlar", "Piston ve segman takımlarında silindir çapı, pim çapı ve standart ya da rektifiye ölçüsü ayırt edicidir.", ["Honda Activa S piston takımı", "CUB 110 cc piston ve segman · 52,40 mm"]],
      ["Karterler ve Kapakları", "Sağ ve sol karter kapaklarının bağlantı delikleri farklıdır. Motor kodu, karter gövdesi ve kapakların hangi motor serisine ait olduğunu gösterir."],
      ["Külbütör ve Piyano Grubu", "Külbütör parçaları subap hareketini iletir. Piyano grubunun mil çapı ve bağlantı yapısı kapağa göre değişir."],
      ["Motor Askıları", "Motoru şasiye bağlayan askılar için bağlantı deliklerinin yerleşimi ve burç ölçüleri karşılaştırılır."],
      ["Yağ Pompası ve Dişlileri", "Yağ pompası ile tahrik dişlisi motora özgü bir takımdır. Motor serisi ve tahrik dişinin sayısı seçimde önemlidir."],
      ["Subap Takımları", "Emme ve egzoz subapları farklı çapta olabilir. Motor kodu ile subap sap ve tabla ölçüleri birlikte değerlendirilir."],
      ["Şanzıman Dişli Setleri", "Vites dişlilerinde diş sayısı, mil üzerindeki konum ve kanal yapısı eşleştirme için gereklidir."],
      ["Vites Milleri", "Vites mekanizmasına ait miller, boyları ve uçlarındaki kanal profilleriyle ayrılır."],
      ["Debriyaj Balataları", "Balata setlerinde disk sayısı, iç ve dış çap ile tırnak yerleşimi debriyaj sepetine uygun olmalıdır."],
      ["Debriyaj Baskıları", "Baskı parçası balata paketini yayların kuvvetiyle bir arada tutar. Yay ve bağlantı düzeni motor serisine göre seçilir."],
      ["Debriyaj Göbekleri", "İç göbekte mil kanalları ve balata yüzeyleri ayırt edicidir. Parçanın ön ve arka yüz fotoğrafları eşleştirmeyi kolaylaştırır."],
      ["Debriyaj Dış Tasları", "Debriyaj tasının dış çapı ve iç çalışma yüzeyi kavrama grubuyla eşleşmelidir."],
      ["Debriyaj Ara Sacları", "Ara saclar balatalar arasına yerleşir. Sacın kalınlığı, iç diş yapısı ve takım adedi modelden modele değişir."],
      ["Ön Varyatörler", "Ön varyatör parçalarında mil çapı, ağırlık kanalları ve kasnak ölçüleri belirleyicidir."],
      ["Arka Varyatörler", "Arka varyatör ve kavrama parçaları için kasnak çapı ve mil bağlantısı karşılaştırılır."],
      ["Varyatör Ağırlıkları (Baga)", "Bagalar dış çap, genişlik ve gram değerine göre tanımlanır. Orijinal ağırlık bilgisi doğru takımı bulmaya yardımcı olur."],
      ["Kavrama Tablaları", "Kavrama tablasının çapı ve balata düzeni arka aktarma grubuyla birlikte değerlendirilir."],
      ["Vites Hilalleri ve Tamburları", "Vites geçiş mekanizmasındaki tambur kanalları ve hilal formu şanzıman serisine özgüdür."],
      ["Rulmanlar", "Rulmanın yanağında yazan kod, iç çap, dış çap ve genişlik doğru parçayı belirlemek için kullanılabilir."],
      ["Yağ Çubukları ve Süzgeçleri", "Yağ çubuğu uzunluğu, kapak dişi ve süzgeç formu motor bloğuna göre farklılık gösterir."],
      ["Keçeler", "Keçelerde iç çap, dış çap ve kalınlık temel ölçülerdir. Eski keçe üzerindeki yazı ya da parçanın konumu eşleştirmeye yardımcı olur."],
    ]),
  },
  {
    slug: "fren-grubu", name: "Fren Grubu", image: "/images/fren.webp",
    description: "Diskler, balatalar, kaliperler ve fren merkezleri.",
    parts: parts([
      ["Fren Balataları", "Kampanalı frenlerde balatanın çapı, genişliği ve yay bağlantıları motosiklet modeline ve kullanıldığı tekerleğe göre değişir.", ["Honda CBF arka kampana balatası", "TVS Wego arka fren balatası"]],
      ["Disk Fren Balataları", "Disk balatasının sırt plakası, pim deliği ve kulakları kalipere göre biçimlenir. Model yılı ve ön ya da arka konum eşleştirmeyi kolaylaştırır.", ["Honda PCX ön disk balatası · 2020–2024", "TVS Jupiter 125 ön disk balatası"]],
      ["Arka Fren Çubukları", "Arka fren çubuğu pedal hareketini kampana koluna iletir. Toplam boy ve uç bağlantıları karşılaştırılır."],
      ["Ön ve Arka Kampanalar", "Kampana göbeğinin iç fren yüzeyi ve tekerlek bağlantısı modelin ön ya da arka düzenine göre değişir."],
      ["Fren Levyeleri", "Fren levyesinin pivot deliği, bağlantı yüzeyi ve sağ veya sol konumu belirleyicidir."],
      ["Fren Merkezleri", "Ana fren merkezlerinde piston çapı, hortum bağlantısı ve montaj şekli motosikletin fren sistemine göre seçilir."],
      ["Ön Fren Diskleri", "Ön disklerde dış çap, kalınlık, bağlantı deliklerinin sayısı ve merkez aralığı karşılaştırılır."],
      ["Fren Kaliper Takımları", "Ön ve arka fren kaliperlerinin montaj delikleri ve balata biçimleri farklı olabilir. Ürünleri karşılaştırırken model yılı ve kaliperin konumu önemlidir."],
      ["Hidrolik Pompa ve Hortumları", "Hidrolik hortumlarda uçların yönü ve hortum boyu dikkate alınır. ABS donanımı bağlantı düzenini değiştirebilir."],
    ]),
  },
  {
    slug: "zincir-ve-disli", name: "Zincir ve Dişli", image: "/images/zincir.webp",
    description: "Aktarma zincirleri, dişli setleri ve gergi parçaları.",
    parts: parts([
      ["Zincirler", "Motosiklet zincirleri seri kodu ve bakla adediyle tanımlanır. Zincirin üzerindeki kod ve mevcut dişlilerin ölçüsü birlikte değerlendirilir.", ["Kuba TK 03 O-ring zincir · 428H / 128 bakla", "KMC 428UO zincir · 110 bakla"]],
      ["Zincir Dişli Setleri", "Takım seçerken ön ve arka diş sayıları, zincir serisi ve bakla adedi birlikte karşılaştırılır.", ["Bajaj Pulsar N 250 set · 36JR0033", "Yamaha YBR set · 14/45 diş, 428H, 118 bakla"]],
      ["Ön Zincir Dişlileri", "Ön dişlide diş sayısının yanında şanzıman çıkış milindeki kanal profili ve sabitleme şekli önemlidir."],
      ["Arka Zincir Dişlileri", "Arka dişli, göbekteki cıvata düzenine ve zincirin serisine göre seçilir. Eski dişlinin diş sayısı karşılaştırılır."],
      ["Dişli Bağlantı Aksamları", "Dişli bağlantı elemanlarının boyu, diş adımı ve oturduğu yüzey göbek yapısına göre değişir."],
      ["Zincir Gergileri ve Kilitleri", "Gergiler salıncak bağlantısına, zincir kilitleri ise zincirin ölçü serisi ve tipine göre ayrılır."],
      ["Ön Dişli Kapakları", "Ön dişliyi örten kapağın bağlantı delikleri ve zincir açıklığı motor bloğuyla eşleşmelidir."],
    ]),
  },
  {
    slug: "elektrik-aksami", name: "Elektrik Aksamı", image: "/images/elektrik.webp",
    description: "Statörler, regülatörler, sensörler ve tesisat parçaları.",
    parts: parts([
      ["Elektrik Tesisatları", "Ana kablo demetinin soketleri ve kolları motosikletin model yılı ve donanımıyla değişir. Soket fotoğrafları eşleştirmede kullanılır."],
      ["CDI ve ECU (Beyinler)", "Ateşleme ve motor kontrol ünitelerinde etiket kodu, soket şekli ve pin dizilimi ayırt edicidir."],
      ["Regülatörler (Konjektörler)", "Şarj regülatörünün soket düzeni ve parça kodu motosikletin elektrik sistemiyle eşleştirilir.", ["Arora AR 50 Kasırga regülatör · MT601A-007", "Mondial Turismo 50 konjektör"]],
      ["Statörler", "Statör sargılarının yerleşimi, çıkış kabloları ve gövde ölçüsü motor tipine göre değişir.", ["TVS Wego 110 statör · KA320020", "Bajaj Pulsar N 250 statör · PD351022"]],
      ["Sensörler ve Müşürler", "Fren, yağ veya vites konumuna ait müşürlerde görev, soket ve bağlantı şekli karşılaştırılır."],
      ["Oksijen Sensörleri", "Egzozdaki oksijen sensörü için konnektör tipi, kablo uzunluğu ve gövde üzerindeki referans kodu incelenir."],
      ["Manyetolar (Rotorlar)", "Manyeto rotorlarında krank bağlantısı, iç çap ve tetikleyici çıkıntıların konumu önemlidir."],
      ["Kontak Kilit Setleri", "Kontak, depo ve sele kilidini içerebilen setlerde kilit yuvaları ve kontak soketi modele göre ayrılır."],
      ["Röleler", "Gövde üzerindeki kod ve bağlantı şeması röleyi tanımlar. Aynı sayıda pine sahip rölelerin bile anma değerleri ve pin yerleşimleri farklı olabilir."],
      ["Dış Bobinler", "Ateşleme bobinlerinde bağlantı uçları, buji kablosu ve montaj aralığı karşılaştırılır."],
      ["Kornalar", "Korna seçiminde besleme gerilimi, soket ve bağlantı ayağı dikkate alınır."],
      ["Flaşörler", "Sinyal flaşörlerinde pin sayısı ve lamba tipine uygunluk ayırt edicidir. Eski flaşörün etiket kodu yol gösterir."],
      ["Kablolar ve Sigortalar", "Sigortanın gövde tipi ve akım değeri, kablonun ise soket ve kesit bilgileri parçayı tanımlar."],
    ]),
  },
  {
    slug: "dis-aksam-ve-grenaj", name: "Dış Aksam ve Grenaj",
    description: "Kaporta panelleri, çamurluklar, aynalar ve gövde bağlantıları.",
    parts: parts([
      ["Kaporta Setleri", "Kaporta setleri kasa serisine, model yılına ve renk koduna göre ayrılır. Set içinde yer alan paneller ürüne göre değişebilir."],
      ["Ön Çamurluklar", "Ön çamurluğun maşa üzerindeki bağlantı aralıkları ve tekerlek çapına göre biçimi değişir."],
      ["Arka Çamurluklar", "Arka çamurluğun şasiye, plakalığa ve arka aydınlatma grubuna bağlandığı noktalar karşılaştırılır."],
      ["Far Panelleri", "Far panelinde far yuvası ile sabitleme tırnakları aynı kasa serisiyle eşleşmelidir."],
      ["Yan Kapaklar", "Sağ ve sol yan kapakların tırnakları ve vida yerleri farklıdır. Kapakların biçimi model yılına, renk kodu ise gövde rengine göre değişir."],
      ["Depo Yan Kapakları", "Depoyu yanlardan örten panellerde bağlantı tırnakları, vida yerleri ve renk kodu belirleyicidir."],
      ["Ayna Takımları", "Motosiklet aynalarında bağlantı dişinin çapı, diş yönü ve montaj tarafı ayırt edicidir. Ürün açıklamasından aynanın tekli veya takım olduğunu görebilirsiniz."],
      ["Portbagajlar", "Arka taşıyıcı demirin şasiye bağlandığı noktalar sele ve arka gövde tasarımına göre değişir."],
      ["Siperlik Camları", "Siperlik camında bağlantı delikleri, yükseklik ve ön panel şekli modelle birlikte değerlendirilir."],
      ["Gidonlar ve Elcikler", "Gidonun çapı ve kumanda bölgeleri, elciklerin uzunluğu ve gaz kolu tarafı birlikte değerlendirilir."],
      ["Ön Amortisörler", "Ön maşa grubunda boru çapı, toplam boy, fren ve aks bağlantıları model yılına göre ayrılır."],
      ["Arka Amortisörler", "Arka amortisör için alt ve üst uç yapısı ile bağlantı merkezleri arasındaki mesafe karşılaştırılır."],
      ["Sehpalar", "Yan ve orta sehpalar şaside farklı noktalara bağlanır. Pivot ve yay bağlantısının fotoğrafı eşleştirmeye yardımcı olur."],
      ["Seleler ve Aksamları", "Sele tabanındaki menteşe, kilit ve tampon konumları gövdeyle eşleşmelidir."],
      ["Fren ve Debriyaj Kolları", "Manetin bağlantı deliği, müşür temas yüzeyi ve kumanda tarafı seçimi belirler."],
      ["Basamaklar", "Sürücü ve yolcu ayak basamaklarının braket, pim ve kauçuk yapısı farklılık gösterir."],
    ]),
  },
  {
    slug: "aydinlatma-grubu", name: "Aydınlatma Grubu",
    description: "Ön far, arka stop, sinyal ve ampul grupları.",
    parts: parts([
      ["Ön Farlar", "Far gövdesi, bağlantı ayakları ve soket şekli motosikletin ön paneline göre seçilir.", ["TVS Apache RTR 200 Euro 4 far · N9225720", "Mondial SFC 100 far"]],
      ["Stop Lambaları", "Arka stoplarda soket, kapak formu ve bağlantı delikleri aracın kuyruk yapısıyla karşılaştırılır."],
      ["Sinyaller ve Camları", "Sinyalin ön veya arka konumu, sağ veya sol tarafı ve soket tipi önemlidir."],
      ["Ampuller", "Ampulün duy tipi, güç değeri ve çalışma gerilimi eski ampulün işaretleriyle belirlenebilir."],
      ["LED Aydınlatma", "LED aydınlatma grubunda modül, konnektör ve armatür bağlantısının modelle eşleşmesi gerekir."],
    ]),
  },
  {
    slug: "yakit-sistemleri", name: "Yakıt Sistemleri",
    description: "Karbüratörler, enjektörler ve yakıt besleme parçaları.",
    parts: parts([
      ["Karbüratör ve Aksamları", "Karbüratörlerde boğaz çapı, jikle tipi ve gaz teli bağlantısı belirleyicidir.", ["Mondial Drift L 125 karbüratör", "Mobylette 15/15 karbüratör"]],
      ["Gaz Kelebekleri", "Gaz kelebeği gövdesi emme hattına bağlanır. Boğaz çapı ve sensör bağlantıları motor serisine göre değişir."],
      ["Enjektörler", "Yakıt enjektörlerinin soketi, gövde referansı ve bağlantı ölçüleri motorun enjeksiyon sistemiyle karşılaştırılır."],
      ["Benzin Pompaları", "Pompa grubunda depo flanşı, elektrik soketi ve parça üzerindeki kod eşleştirme için kullanılabilir."],
      ["Benzin Muslukları", "Musluğun depoya bağlanma biçimi ve yakıt çıkış yönü modele göre değişir."],
      ["Benzin Filtreleri", "Filtrenin hortum bağlantı çapı ve yakıt hattındaki yeri parçayı ayırt etmeye yardımcı olur."],
      ["Emme Manifoldları", "Manifoldun silindir kapağına ve karbüratör ya da gaz kelebeğine bağlanan iki ucu birlikte değerlendirilir."],
    ]),
  },
  {
    slug: "teker-grubu", name: "Teker Grubu",
    description: "Jantlar, iç lastikler, miller ve teker göbekleri.",
    parts: parts([
      ["Ön ve Arka Jantlar", "Jant çapı ve genişliğiyle birlikte aks, fren ve göbek bağlantıları aracın ön ya da arka düzenine göre seçilir."],
      ["İç Lastikler", "İç lastiğin ebat işareti dış lastik ve jantla, sibop tipi de janttaki yuva ile eşleşmelidir."],
      ["Teker Milleri ve Siboplar", "Milin çap ve uzunluğu aks bağlantısını, sibobun taban şekli ve açısı janta yerleşimini belirler."],
      ["Ön Göbekler", "Ön göbekte rulman yuvası, aks ölçüsü ve fren bağlantısı karşılaştırılır."],
      ["Arka Göbekler", "Arka göbek, teker mili ve fren parçalarının yanında aktarma dişlisinin yerleşimiyle de eşleşmelidir."],
      ["Jant Telleri", "Tel boyu, çapı, kıvrımı ve nipel tipi jant ile göbeğin örüm düzenine göre değişir."],
      ["Salıncaklar ve Mafsallar", "Arka salıncakta şasi bağlantısı, burç ölçüleri ve aks yuvası modelle eşleştirilir."],
      ["Kaplin Lastikleri", "Arka dişli taşıyıcısındaki kaplin lastiklerinin sayısı ve formu göbekteki yuvalara göre farklılık gösterir."],
    ]),
  },
  {
    slug: "mars-grubu", name: "Marş Grubu",
    description: "Marş motorları, otomatikler, dişliler ve rubleler.",
    parts: parts([
      ["Marş Motorları", "Marş motorunun bağlantı ayakları, tahrik ucu ve üzerindeki referans kodu motor bloğuyla eşleştirilir.", ["Bajaj Pulsar NS 200 marş motoru · JL351600", "Kuba Zenzero marş motoru"]],
      ["Marş Otomatikleri", "Marş otomatiğinin uç yerleşimi, kumanda soketi ve çalışma gerilimi modele göre karşılaştırılır."],
      ["Marş Dişlileri", "Dişli sayısı, iç çap ve mildeki konum marş aktarma parçalarını ayırt eder."],
      ["Marş Milleri", "Marş milinde toplam uzunluk, kanal yapısı ve dişli oturma yüzeyleri belirleyicidir."],
      ["Marş Rubleleri", "Tek yönlü kavrama grubunda iç ve dış çap ile bağlantı deliklerinin düzeni modele göre değişir."],
    ]),
  },
  {
    slug: "egzoz-grubu", name: "Egzoz Grubu",
    description: "Egzozlar, borular, muhafazalar ve bağlantı elemanları.",
    parts: parts([
      ["Egzozlar", "Egzoz seçiminde silindir çıkışı, şasi askısı ve varsa sensör yuvası birlikte karşılaştırılır.", ["Mondial Revival 50 egzoz", "Kuba Ege 50 cc egzoz"]],
      ["Egzoz Muhafazaları", "Isı kalkanı ve muhafazalarda vida aralığı ile susturucunun dış formu belirleyicidir."],
      ["Egzoz Boruları", "Egzoz borusunun flanşı, çapı ve kıvrımları motor ve şasi yerleşimine göre değişir."],
      ["Emisyon Parçaları", "Emisyon sisteminde kullanılan parçalar görevlerine, motor serisine ve model yılına göre ayrılır. Hortum ve soket bağlantıları aynı seride de değişebilir."],
      ["Egzoz Bağlantı Parçaları", "Egzoz askısı, flanş ve kelepçe gibi elemanlar boru çapı ve bağlantı yerine göre ayrılır."],
    ]),
  },
  {
    slug: "tel-grubu", name: "Tel Grubu",
    description: "Gaz, fren, debriyaj ve gösterge telleri.",
    parts: parts([
      ["Gaz Telleri", "Gaz telinin boyu, kılıf uzunluğu ve uç başlıkları gaz kolu ile motor tarafındaki bağlantıya göre seçilir."],
      ["Fren Telleri", "Mekanik fren telinde iki uç bağlantısı, ayar vidası ve kılıf boyu karşılaştırılır."],
      ["Debriyaj Telleri", "Debriyaj telinin manet ve motor tarafındaki başlıkları ile ayar bağlantısı modelden modele farklıdır."],
      ["Kilometre Telleri", "Mekanik hız göstergesi telinde gösterge ve redüktör uçlarıyla toplam kılıf boyu incelenir."],
      ["Devir Telleri", "Mekanik devir saati telinin gösterge ve motor uçlarındaki bağlantıları modele özgüdür."],
      ["Jikle Telleri", "Jikle telinin kol ve karbüratör bağlantılarıyla telin dış kılıf boyu birlikte karşılaştırılır."],
    ]),
  },
  {
    slug: "benzin-depo-grubu", name: "Benzin Depo Grubu",
    description: "Yakıt depoları, depo kapakları, hortumlar ve şamandıralar.",
    parts: parts([
      ["Benzin Depoları", "Depo formu, şasi bağlantıları ve pompa ya da musluk yuvası motosikletin kasa serisine göre değişir."],
      ["Depo Şamandıraları", "Şamandıranın kol geometrisi, flanşı ve elektrik bağlantısı depo ve gösterge sistemiyle eşleştirilir."],
      ["Benzin Hortumları", "Hortum seçiminde yakıt sisteminin tipi, bağlantı uçları ve iç çap dikkate alınır."],
      ["Benzin Depo Kapakları", "Depo ağzının çapı, kapaktaki kilit düzeni ve varsa menteşe bağlantısı önemlidir."],
    ]),
  },
  {
    slug: "eksantrik-grubu", name: "Eksantrik Grubu",
    description: "Eksantrik milleri, zamanlama zincirleri ve dişlileri.",
    parts: parts([
      ["Eksantrik Zincirleri", "Zamanlama zincirinin bakla sayısı ve tipi motor koduna göre belirlenir."],
      ["Eksantrik Milleri", "Eksantrik milinde yatak yüzeyleri, dişli bağlantısı ve motor kodu eşleştirme için kullanılır."],
      ["Eksantrik Dişlileri", "Zamanlama dişlisinin diş sayısı, bağlantı delikleri ve zincir tipi birlikte değerlendirilir."],
    ]),
  },
  {
    slug: "kayislar", name: "Kayışlar",
    description: "Scooter aktarma sistemleri için varyatör kayışları.",
    parts: parts([
      ["Varyatör Kayışları", "Kayışın üzerinde yazan ölçü ve üretici kodu, model bilgisiyle birlikte eşleştirmeyi kolaylaştırır.", ["Kymco Agility kayış · 781 × 20 × 30", "Honda Spacy kayış · 721 × 18,5 × 30"]],
    ]),
  },
  {
    slug: "filtre-grubu", name: "Filtre Grubu",
    description: "Motorun hava girişinde kullanılan filtre elemanları.",
    parts: parts([
      ["Hava Filtreleri", "Filtre elemanının dış formu, conta çevresi ve hava kutusundaki yuvası motosikletin kasa serisine göre değişir.", ["Mondial Revival 50 hava filtresi elemanı"]],
    ]),
  },
  {
    slug: "conta-grubu", name: "Conta Grubu",
    description: "Motor bloğu ve kapaklar için conta takımları.",
    parts: parts([
      ["Conta Takımları", "Conta takımları motor hacmine ve kapsadığı bölüme göre ayrılır. Takıma dahil olan kapak ve karter contalarını ürün açıklamasında karşılaştırabilirsiniz.", ["Mondial Drift L 125 conta takımı"]],
    ]),
  },
  {
    slug: "kilometre-saatleri", name: "Kilometre Saatleri",
    description: "Motosiklet hız göstergeleri ve gösterge panoları.",
    parts: parts([
      ["Gösterge Panoları", "Göstergenin mekanik veya elektronik girişi, soket dizilimi ve ön panel bağlantısı modelle karşılaştırılır.", ["TVS Ntorq 125 gösterge · K2160380", "Mondial Z-One S 180 dijital gösterge"]],
    ]),
  },
  {
    slug: "bujiler", name: "Bujiler",
    description: "Ateşleme sistemi için buji ve buji başlıkları.",
    parts: parts([
      ["Ateşleme Bujileri", "Buji kodu, diş uzunluğu ve üreticinin motor için belirlediği ısı değeri doğru parçanın bulunmasına yardımcı olur.", ["NGK CR7HSA · 4549", "NGK D8EA · 2120"]],
      ["Buji Başlıkları", "Başlığın buji terminaline ve ateşleme kablosuna bağlantısı karşılaştırılır. Başlığın açı ve boyu da önemlidir."],
    ]),
  },
  {
    slug: "akuler", name: "Aküler",
    description: "Motosiklet elektrik sistemine uygun akü tipleri.",
    parts: parts([
      ["Motosiklet Aküleri", "Akünün kodu, kasa ölçüleri, kutup yönü ve üreticinin öngördüğü elektrik değerleri birlikte değerlendirilir.", ["Varta YTX7L-BS · 12 V, 6 Ah"]],
    ]),
  },
];

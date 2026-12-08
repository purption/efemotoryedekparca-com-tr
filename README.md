# Efe Motor Yedek Parça

Motosiklet parça grupları, marka ve modeller için Türkçe Next.js kataloğu. Sayfalar derleme sırasında statik HTML olarak üretilir. Görseller ve yazı tipleri siteyle birlikte sunulur.

## Yerel geliştirme

Node.js 22 veya üzeri ile proje klasöründe çalıştırın.

```sh
npm ci
npm run dev
```

## Üretim

```sh
npm run build
npm run preview
```

Önizleme adresi terminalde görünür. Statik barındırma için `out/` klasörünün tamamını yükleyin. Sunucu alt klasörlerde `index.html`, bilinmeyen adreslerde HTTP 404 durumuyla `404.html` sunmalıdır.

Canonical adresleri ve site haritası varsayılan olarak `https://efemotoryedekparca.com.tr` alan adını kullanır. Başka bir alan adı için `NEXT_PUBLIC_SITE_URL` ortam değişkenini derlemeden önce ayarlayın.

## İçerik

Ana sayfadaki seçici, markaları ve modelleri `src/data/brands.ts` dosyasından okur. Her modelin kendi tanıtım adresi vardır. Örneğin `/tvs-jupiter-yedek-parca-110cc-125cc/` sayfasındaki mağaza düğmesi 110 cc ve 125 cc parçalarının bulunduğu koleksiyonu açar. Önceki `/markalar/[marka]/[model]/` adresleri yeni tanıtım sayfalarına yönlendirir.

Model koleksiyonlarının bağlantıları `src/data/model-store.ts`, parça gruplarının mağaza bağlantıları `src/data/catalog-store.ts` içindedir. Kategori açıklamaları `src/data/catalog.ts` ve modele göre parça örnekleri `src/data/model-parts.json` dosyalarındadır. İletişim bilgileri `src/data/business.ts` dosyasından yönetilir.

## Jupiter 125 modeli

Ana sayfadaki scooter bu proje için Three.js ile modellenmiştir. Dış oranlar ve görünüm için TVS Jupiter 125 Disc esas alınmıştır. İç bileşenler ve ayrılma hareketi tanıtım amaçlıdır. [Üreticinin model ve teknik özellikler sayfası](https://www.tvsmotor.com/tvs-jupiter-125/disc)

`src/components/jupiter/` içinde kaporta, kokpit, yürüyen aksam, motor ve CVT bileşenleri ayrı geometrilerle çizilmiştir. Her sökülebilir bileşenin konumu ve ayrılma evresi modelde tanımlanır. Kontroller hem otomatik döngüyü hem de elle incelemeyi destekler. Hareket azaltma tercihi etkinse model sabit açılır.

İlk görüntü, etkileşimli sahneden alınmış yerel bir WebP dosyasıdır. Üç boyutlu sahne WebGL 2 destekleyen cihazlarda yüklenir. Metal ve cam üzerindeki yansımalar için Sergej Majboroda’nın CC0 lisanslı stüdyo çekiminin küçültülmüş HDR sürümü kullanılır. [Poly Haven · Studio Small 08](https://polyhaven.com/a/studio_small_08)

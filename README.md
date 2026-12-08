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

Site Ana sayfa, Yedek Parça, Markalar, Hakkımızda ve İletişim sayfalarından oluşur. Ana sayfadaki Jupiter düğmesi Efe Motor mağazasında 110 ve 125 cc parçalarının koleksiyonunu açar.

Markalar ve mağaza koleksiyonları `src/data/brands.ts` dosyasındadır. Yedek parça grupları `src/data/catalog.ts`, mağaza adresleri `src/data/catalog-store.ts` ve iletişim bilgileri `src/data/business.ts` dosyasından yönetilir.

## Jupiter 125 modeli

Ana sayfadaki scooter bu proje için Three.js ile modellenmiştir. Dış oranlar ve görünüm için TVS Jupiter 125 Disc esas alınmıştır. İç bileşenler ve ayrılma hareketi tanıtım amaçlıdır. [Üreticinin model ve teknik özellikler sayfası](https://www.tvsmotor.com/tvs-jupiter-125/disc)

`src/components/jupiter/` içindeki model sürüklenerek veya yön tuşlarıyla döndürülebilir. Söküm sırasında kamera ve kaynaklı şasi yerinde kalır. Parça grupları sırayla açılır. Açılan her parçanın yeri, o açıdan ekranda kapladığı alana göre hesaplanır. Birleşirken parçalar yavaşlar ve yuvalarına oturduklarında kısa bir ışık yansıması görünür. Marka vitrini parçacıklarla geçiş yapar ve seçili markanın mağaza koleksiyonunu açar. Hareket azaltma tercihi etkinse model ve marka vitrini sabit açılır.

İlk görüntü, etkileşimli sahneden alınmış yerel bir WebP dosyasıdır. Üç boyutlu sahne WebGL 2 destekleyen cihazlarda yüklenir. Metal ve cam üzerindeki yansımalar için Sergej Majboroda’nın CC0 lisanslı stüdyo çekiminin küçültülmüş HDR sürümü kullanılır. [Poly Haven · Studio Small 08](https://polyhaven.com/a/studio_small_08)

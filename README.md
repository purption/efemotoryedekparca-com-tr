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

Parça grupları ve açıklamaları `src/data/catalog.ts` dosyasındadır. Ana sayfadaki seçici, markaları ve modelleri `src/data/brands.ts` dosyasından okur. Model sayfalarında gösterilen örnek parçalar `src/data/model-parts.json` dosyasında marka kodu ve model adına göre düzenlenir. Telefon ve WhatsApp bilgileri `src/data/business.ts` dosyasındadır. Katalog, marka ve model sayfaları ile site haritası bu verilerden oluşturulur.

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

Parça grupları, açıklamalar ve arama örnekleri `src/data/catalog.ts` dosyasında, markalar ve modeller `src/data/brands.ts` dosyasında, telefon ve WhatsApp bilgileri `src/data/business.ts` dosyasında tutulur. Katalog ve marka sayfaları ile site haritası bu verilerden oluşturulur.

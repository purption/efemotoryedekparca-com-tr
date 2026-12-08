import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-ext-400.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow/latin-ext-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-ext-700.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/barlow-condensed/latin-ext-800.css";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { siteOrigin } from "@/data/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: { default: "Efe Motor | Motosiklet Yedek Parçaları ve Model Desteği", template: "%s | Efe Motor" },
  description: "Motosikletinizin marka ve modeline göre yedek parça rehberini inceleyin. Ürün kodları, fiyat ve stok bilgileri için Efe Motor mağazasındaki koleksiyona ulaşın.",
  openGraph: { siteName: "Efe Motor Yedek Parça", type: "website", locale: "tr_TR", images: [{ url: "/images/sport.webp", width: 1760, height: 640, alt: "Efe Motor motosiklet yedek parça kataloğu" }] },
  icons: { icon: "/icon.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="tr"><body>
    <a className="skip-link" href="#icerik">İçeriğe geç</a>
    <SiteHeader />{children}<SiteFooter />
  </body></html>;
}

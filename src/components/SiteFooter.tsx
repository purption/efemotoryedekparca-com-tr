import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { business } from "@/data/business";

export default function SiteFooter() {
  return <footer className="site-footer"><div className="shell">
    <div className="footer-grid">
      <div><Link prefetch={false} href="/" aria-label="Efe Motor ana sayfa"><img className="footer-logo" src="/brands/logo.webp" width="164" height="59" alt="Efe Motor Yedek Parça" loading="lazy" /></Link>
        <p>Motosiklet yedek parça rehberi</p></div>
      <nav aria-label="Alt menü"><h2>Kataloğu keşfedin</h2><Link prefetch={false} href="/motosiklet-yedek-parca/">Yedek parçalar</Link><Link prefetch={false} href="/markalar/">Motosiklet markaları</Link></nav>
      <nav aria-label="Firma bağlantıları"><h2>Efe Motor</h2><a href={business.storeUrl}>Efe Motor mağazası</a><Link prefetch={false} href="/hakkimizda/">Hakkımızda</Link><Link prefetch={false} href="/iletisim/">İletişim</Link></nav>
      <div className="footer-contacts"><h2>Parça danışma hattı</h2><a href={business.phoneHref}><Phone size={15} />{business.phoneDisplay}</a>
        <a href={business.whatsappUrl}><MessageCircle size={16} />WhatsApp’tan yazın</a></div>
    </div>
    <div className="footer-base">© {new Date().getFullYear()} Efe Motor Yedek Parça</div>
  </div></footer>;
}

import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { business } from "@/data/business";
import { navigation } from "@/data/navigation";

export default function SiteFooter() {
  return (
    <footer className="colophon">
      <div className="shell">
        <div className="colophon-main">
          <div className="colophon-brand">
            <Link className="colophon-logo" href="/" prefetch={false} aria-label="Efe Motor ana sayfa">
              <img src="/brands/logo.webp" width="150" height="54" loading="lazy" alt="Efe Motor Yedek Parça" />
            </Link>
            <a className="colophon-store" href={business.storeUrl}>
              Efe Motor mağazası
            </a>
          </div>
          <nav className="colophon-pages" aria-labelledby="colophon-pages-title">
            <h2 id="colophon-pages-title">Sayfalar</h2>
            <div>{navigation.map(({ href, label }) => <Link key={href} href={href} prefetch={false}>{label}</Link>)}</div>
          </nav>
          <div className="colophon-contact">
            <h2>İletişim</h2>
            <a href={business.phoneHref}><Phone size={16} aria-hidden="true" />{business.phoneDisplay}</a>
            <a href={business.whatsappUrl}><MessageCircle size={16} aria-hidden="true" />WhatsApp</a>
          </div>
        </div>
        <div className="colophon-base">© {new Date().getFullYear()} Efe Motor Yedek Parça</div>
      </div>
    </footer>
  );
}

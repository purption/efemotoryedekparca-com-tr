import type { Metadata } from "next";
import Link from "next/link";
import { business, whatsappMessageUrl } from "../../data/business";
import "../company.css";

export const metadata: Metadata = {
  title: "İletişim",
  description: "Motosikletiniz için yedek parça ve model uyumu hakkında bilgi almak üzere Efe Motor’a WhatsApp veya telefonla ulaşın.",
  alternates: { canonical: "/iletisim/" },
};

export default function ContactPage() {
  return (
    <main id="icerik" className="company-page">
      <div className="shell">
        <nav className="company-crumbs" aria-label="Sayfa yolu">
          <Link href="/">Ana sayfa</Link><span aria-hidden="true">/</span><span aria-current="page">İletişim</span>
        </nav>
        <header className="company-heading">
          <h1>İletişim</h1>
          <p>Motosikletiniz için aradığınız parçayı veya model uyumuyla ilgili sorularınızı bize iletin.</p>
        </header>
        <section className="contact-layout" aria-label="İletişim seçenekleri">
          <div className="contact-primary">
            <svg className="contact-chat-icon" aria-hidden="true" width="42" height="42" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M28 15.3a11.8 11.8 0 0 1-17.5 10.4L4 27.5l1.8-6.1A11.8 11.8 0 1 1 28 15.3Z" />
              <path d="M12 10.3c-.7-.4-1.7.4-1.7 1.6 0 3.2 3.9 7.2 7.6 8.1 1.9.4 2.8-.5 3-1.8l-2.8-1.5-1.1 1c-1.6-.7-3-2-3.9-3.7l.9-1.2-1.2-2.5Z" />
            </svg>
            <h2>WhatsApp’tan yazın</h2>
            <p>Aradığınız parçanın adını, varsa kodunu veya fotoğrafını gönderin. Motosikletinizin marka, model ve üretim yılını da ekleyin.</p>
            <a className="company-button" href={whatsappMessageUrl("Merhaba, motosikletim için yedek parça hakkında bilgi almak istiyorum.")}>
              WhatsApp’ta görüşme başlat
            </a>
          </div>
          <div className="contact-details">
            <section>
              <h2>Telefon</h2>
              <a className="contact-number" href={business.phoneHref}>{business.phoneDisplay}</a>
            </section>
            <section>
              <h2>Parçanın adını mı arıyorsunuz?</h2>
              <p>Motor, fren, elektrik ve diğer parça gruplarını katalogda inceleyebilirsiniz.</p>
              <Link className="company-text-link" href="/motosiklet-yedek-parca/">Yedek parça kataloğu</Link>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}

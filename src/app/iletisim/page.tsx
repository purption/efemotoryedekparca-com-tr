import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, MessageCircle, Phone, Store } from "lucide-react";
import { business } from "@/data/business";
import "../company.css";

export const metadata: Metadata = {
  title: "İletişim",
  description: "Efe Motor Yedek Parça’ya telefon veya WhatsApp üzerinden ulaşın. Online mağazamızı ziyaret edin.",
  alternates: { canonical: "/iletisim/" },
};

const channels = [
  { label: "Telefon", value: business.phoneDisplay, href: business.phoneHref, Icon: Phone },
  { label: "WhatsApp", value: "Mesaj gönder", href: business.whatsappUrl, Icon: MessageCircle },
  { label: "Online mağaza", value: "efemotoryedekparca.com", href: business.storeUrl, Icon: Store },
];

export default function ContactPage() {
  return (
    <main id="icerik" className="company-page contact-page">
      <div className="shell">
        <nav className="company-crumbs" aria-label="Sayfa yolu">
          <Link href="/">Ana sayfa</Link>
          <ChevronRight aria-hidden="true" size={13} />
          <span aria-current="page">İletişim</span>
        </nav>

        <div className="contact-layout">
          <div className="contact-copy">
            <h1>İletişim</h1>
            <ul className="contact-channels" aria-label="İletişim kanalları">
              {channels.map(({ label, value, href, Icon }) => (
                <li key={label}>
                  <a href={href}>
                    <Icon aria-hidden="true" size={23} strokeWidth={1.65} />
                    <span className="contact-channel-text">
                      <span>{label}</span>
                      <strong>{value}</strong>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <img className="contact-photo" src="/images/sport-mobile.webp" width="760" height="696"
            alt="Mavi bir spor motosikletin ön farları ve fren diski" />
        </div>
      </div>
    </main>
  );
}

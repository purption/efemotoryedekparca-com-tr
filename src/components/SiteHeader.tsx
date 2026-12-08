"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { Headset, Menu, Phone, Search, X } from "lucide-react";
import { business } from "@/data/business";

const pages = [
  ["/", "Ana Sayfa"],
  ["/motosiklet-yedek-parca/", "Yedek Parçalar"],
  ["/markalar/", "Markalar"],
  ["/hakkimizda/", "Hakkımızda"],
] as const;

export default function SiteHeader() {
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const searchDialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  function openSearch() {
    setMenuOpen(false);
    searchDialog.current?.showModal();
    searchInput.current?.focus();
  }

  function navItems() {
    return pages.map(([href, name]) => {
      const active = href === "/" ? path === "/" : path.startsWith(href.slice(0, -1));
      return <Link prefetch={false} key={href} href={href} className={active ? "is-current" : undefined}
        aria-current={path === href ? "page" : active ? "location" : undefined}
        onClick={() => setMenuOpen(false)}>{name}</Link>;
    });
  }

  return (
    <header className="site-header">
      <div className="utility"><div className="shell utility-inner">
        <span><span className="utility-mark" aria-hidden="true" />Motosiklet yedek parça kataloğu</span>
        <a href={business.phoneHref}><Phone size={13} aria-hidden="true" /> {business.phoneDisplay}</a>
      </div></div>
      <div className="header-main shell">
        <Link prefetch={false} className="header-logo" href="/" aria-label="Efe Motor Yedek Parça ana sayfa" onClick={() => setMenuOpen(false)}>
          <img src="/brands/logo.webp" width="150" height="54" alt="Efe Motor Yedek Parça" />
        </Link>
        <nav className="desktop-nav" aria-label="Ana menü">{navItems()}</nav>
        <div className="header-actions">
          <button type="button" className="search-trigger" onClick={openSearch} aria-label="Katalogda parça ara" aria-haspopup="dialog"><Search size={21} /></button>
          <Link prefetch={false} className="button primary header-contact" href="/iletisim/"><Headset size={17} aria-hidden="true" /> İletişim</Link>
          <button type="button" className="menu-trigger" aria-controls="mobile-navigation" aria-expanded={menuOpen} aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        </div>
      </div>
      <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobil menü" hidden={!menuOpen}
        onKeyDown={event => { if (event.key === "Escape") { setMenuOpen(false); document.querySelector<HTMLButtonElement>(".menu-trigger")?.focus(); } }}>
        {navItems()}<Link prefetch={false} href="/iletisim/" onClick={() => setMenuOpen(false)}>İletişim</Link>
      </nav>
      <dialog className="search-dialog" ref={searchDialog} aria-labelledby="search-title"
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div className="dialog-body">
          <div className="dialog-title"><h2 id="search-title">Katalogda parça ara</h2><button type="button" aria-label="Aramayı kapat" onClick={() => searchDialog.current?.close()}><X /></button></div>
          <form action="/motosiklet-yedek-parca/" method="get" className="search-form" role="search">
            <label htmlFor="header-query">Parça adı, kategori veya parça kodu</label>
            <div><input id="header-query" ref={searchInput} type="search" name="q" placeholder="Örn. fren diski" maxLength={120} required />
              <button type="submit" className="button primary"><Search size={17} /> Ara</button></div>
          </form>
        </div>
      </dialog>
    </header>
  );
}

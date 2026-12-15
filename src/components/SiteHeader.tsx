"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Menu, Store, X } from "lucide-react";
import { business } from "@/data/business";
import { navigation } from "@/data/navigation";
import BrandMenu from "./BrandMenu";
import "./navigation.css";

export default function SiteHeader() {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const menu = useRef<HTMLDetailsElement>(null);

  function closeMenu() {
    if (menu.current?.open) menu.current.open = false;
  }

  useEffect(() => {
    closeMenu();
  }, [pathname]);

  useEffect(() => {
    function handleOutside(event: PointerEvent) {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) closeMenu();
    }
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, []);

  const links = (desktop: boolean) => navigation.map(({ href, label }) => href === "/markalar/" ? (
    desktop ? <BrandMenu key={href} current={pathname === "/markalar"} /> :
      <a key={href} href={href} onClick={closeMenu} aria-current={pathname === "/markalar" ? "page" : undefined}>{label}</a>
  ) : (
    <Link key={href} href={href} prefetch={false} onClick={closeMenu}
      aria-current={pathname === (href.replace(/\/$/, "") || "/") ? "page" : undefined}>
      {label}
    </Link>
  ));

  return (
    <header className="masthead">
      <div className="shell masthead-row">
        <Link className="masthead-brand" href="/" prefetch={false} aria-label="Efe Motor ana sayfa" onClick={closeMenu}>
          <img src="/brands/logo.webp" width="150" height="54" alt="Efe Motor Yedek Parça" />
        </Link>
        <nav className="masthead-pages" aria-label="Ana menü">{links(true)}</nav>
        <a className="masthead-store" href={business.storeUrl}>
          <Store size={17} strokeWidth={1.8} aria-hidden="true" /> Mağazaya git
        </a>
        <details className="masthead-disclosure" ref={menu}
          onBlur={event => {
            if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) closeMenu();
          }}
          onKeyDown={event => {
            if (event.key === "Escape" && event.currentTarget.open) {
              event.preventDefault();
              closeMenu();
              event.currentTarget.querySelector("summary")?.focus();
            }
          }}>
          <summary aria-label="Ana menü" aria-controls="mobile-navigation">
            <Menu size={23} strokeWidth={1.7} aria-hidden="true" />
            <X size={22} strokeWidth={1.7} aria-hidden="true" />
          </summary>
          <nav className="masthead-mobile" id="mobile-navigation" aria-label="Mobil menü">{links(false)}</nav>
        </details>
      </div>
    </header>
  );
}

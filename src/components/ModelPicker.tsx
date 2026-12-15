"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Box, ChevronRight, Search } from "lucide-react";
import { brands, brandStoreUrl } from "@/data/brands";
import { motorcycles } from "@/data/motorcycles";
import "./model-picker.css";

function searchKey(text: string) {
  return text.toLowerCase().replaceAll("ı", "i").normalize("NFD").replace(/[^a-z0-9]/g, "");
}

type PickerProps = {
  brandSlug?: string;
  onNavigate?: () => void;
};

export default function ModelPicker({ brandSlug, onNavigate }: PickerProps) {
  const [preview, setPreview] = useState(brands[0].slug);
  const [query, setQuery] = useState("");
  const scrollArea = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const inMenu = !!onNavigate;
  const selected = brands.find(brand => brand.slug === (brandSlug || preview)) ?? brands[0];
  const term = searchKey(query);
  const visible = motorcycles.filter(bike => term
    ? searchKey(bike.name).includes(term)
    : bike.brand === selected.slug);

  useEffect(() => {
    const list = rail.current;
    const item = list?.querySelector('[aria-current="true"]');
    if (list && item && list.scrollWidth > list.clientWidth) {
      const x = item.getBoundingClientRect().left - list.getBoundingClientRect().left;
      list.scrollLeft += x - (list.clientWidth - item.clientWidth) / 2;
    }
  }, [brandSlug]);

  function select(slug: string) {
    setPreview(slug);
    setQuery("");
    if (scrollArea.current) scrollArea.current.scrollTop = 0;
  }

  return (
    <div className={inMenu ? "model-picker menu-picker" : "model-picker"}>
      <div className="maker-rail" aria-label="Motosiklet markaları" role="group" ref={rail}>
        {brands.map(brand => {
          const content = <>
            <img src={`/brands/${brand.slug}.webp`} width="76" height="32" alt="" />
            <span>{brand.name}</span><ChevronRight size={16} aria-hidden="true" />
          </>;
          const active = !term && brand.slug === selected.slug;
          return inMenu ? (
            <button key={brand.slug} type="button" aria-pressed={active}
              onPointerEnter={event => { if (event.pointerType === "mouse") select(brand.slug); }}
              onClick={() => select(brand.slug)}>{content}</button>
          ) : (
            <a key={brand.slug} href={`#${brand.slug}`} aria-current={active ? "true" : undefined}
              onClick={() => select(brand.slug)}>{content}</a>
          );
        })}
      </div>
      <div className="model-results" ref={scrollArea}>
        <div className="model-toolbar">
          <div className="model-title" aria-live="polite">
            <h2>{term ? "Arama sonuçları" : selected.name}</h2>
            <span>{visible.length} model</span>
          </div>
          {inMenu ? (
            <a className="model-all" href={`/markalar/#${selected.slug}`} onClick={onNavigate}>
              Tüm modeller <ChevronRight size={15} aria-hidden="true" />
            </a>
          ) : (
            <label className="model-search">
              <Search size={18} aria-hidden="true" />
              <input type="search" placeholder="Marka veya model ara" aria-label="Marka veya model ara"
                value={query} onChange={event => setQuery(event.target.value)} />
            </label>
          )}
        </div>
        <div className="model-grid">
          {visible.map((bike, index) => (
            <a href={`/markalar/#${bike.slug}`} onClick={onNavigate} key={bike.slug} className="model-tile"
              aria-label={`${bike.name} modelini üç boyutlu incele`}>
              <img width="300" height="300" src={bike.image} alt={bike.name}
                loading={index < (inMenu ? 12 : 8) ? "eager" : "lazy"} decoding="async" />
              <span>{bike.name}<Box size={16} strokeWidth={1.6} aria-hidden="true" /></span>
            </a>
          ))}
        </div>
        {!visible.length && <div className="empty-models">
          <p>Bu adla eşleşen bir motosiklet bulunamadı.</p>
          <button type="button" onClick={() => setQuery("")}>Aramayı temizle</button>
        </div>}
        {!inMenu && !term && <a className="model-all store-range" href={brandStoreUrl(selected)}>
          Tüm {selected.name} yedek parçaları <ArrowUpRight size={17} aria-hidden="true" />
        </a>}
      </div>
    </div>
  );
}

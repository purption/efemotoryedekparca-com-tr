"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Gauge, Search } from "lucide-react";
import { brands, modelPath } from "@/data/brands";
import "./model-picker.css";

export default function ModelPicker() {
  const router = useRouter();
  const [brandSlug, setBrandSlug] = useState("");
  const [model, setModel] = useState("");
  const brand = brands.find(item => item.slug === brandSlug);

  function showParts(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (brand && model) router.push(modelPath(brand, model));
  }

  return (
    <section aria-labelledby="model-picker-title" className="model-picker">
      <div className="shell model-picker__inner">
        <div className="model-picker__heading">
          <Gauge size={34} strokeWidth={1.6} aria-hidden="true" />
          <h2 id="model-picker-title">Modelden parça bul</h2>
        </div>
        <form className="model-picker__controls" onSubmit={showParts} aria-labelledby="model-picker-title">
          <label className="model-picker__field">
            <span className="model-picker__step" aria-hidden="true">{brand ? <Check size={15} /> : "1"}</span>
            <select aria-label="Motosiklet markası" required value={brandSlug} onChange={event => {
              setBrandSlug(event.target.value);
              setModel("");
            }}>
              <option value="">Marka seçin</option>
              {brands.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}
            </select>
            <ChevronDown className="model-picker__chevron" size={16} aria-hidden="true" />
          </label>
          <label className="model-picker__field">
            <span className="model-picker__step" aria-hidden="true">{model ? <Check size={15} /> : "2"}</span>
            <select aria-label="Motosiklet modeli" required disabled={!brand} value={model} onChange={event => setModel(event.target.value)}>
              <option value="">Model seçin</option>
              {brand?.models.map(name => <option key={name} value={name}>{name}</option>)}
            </select>
            <ChevronDown className="model-picker__chevron" size={16} aria-hidden="true" />
          </label>
          <button className="model-picker__submit" type="submit" disabled={!brand || !model}>
            <Search size={18} strokeWidth={2} aria-hidden="true" /> Parçaları göster
          </button>
        </form>
        <noscript>
          <style>{".model-picker__controls{display:none}"}</style>
          <a className="model-picker__fallback" href="/markalar/">Marka ve model listesine git</a>
        </noscript>
      </div>
    </section>
  );
}

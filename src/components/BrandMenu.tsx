"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

const ModelPicker = lazy(() => import("./ModelPicker"));

export default function BrandMenu({ current }: { current: boolean }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const closing = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!open) return;
    function onOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      window.clearTimeout(closing.current);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);
  return (
    <div className="maker-nav" ref={root}
      onPointerEnter={() => window.clearTimeout(closing.current)}
      onPointerLeave={event => {
        if (open && event.pointerType === "mouse") closing.current = window.setTimeout(() => setOpen(false), 150);
      }}
      onBlur={event => {
        if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}>
      <a href="/markalar/" aria-current={current ? "page" : undefined} onClick={() => setOpen(false)}
        onPointerEnter={event => { if (event.pointerType === "mouse") setOpen(true); }}>Markalar</a>
      <button type="button" className="maker-toggle" ref={toggle}
        aria-label="Marka ve modeller" aria-expanded={open} aria-controls={open ? "maker-panel" : undefined}
        onClick={() => setOpen(!open)}>
        <ChevronDown size={15} aria-hidden="true" />
      </button>
      {open && <div id="maker-panel" className="maker-panel">
        <div className="shell">
          <Suspense fallback={<div className="maker-loading">Modeller yükleniyor…</div>}>
            <ModelPicker onNavigate={() => setOpen(false)} />
          </Suspense>
        </div>
      </div>}
    </div>
  );
}

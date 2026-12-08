"use client";

import { Pause, Play, Store } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { brands, brandStoreUrl } from "@/data/brands";
import "./brand-showcase.css";

const width = 420;
const height = 114;
const hold = 3100;
const flight = 700;
const source = (index: number) => `/brands/showcase/${brands[index].slug}.webp`;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

type Grain = { x: number; y: number; dx: number; dy: number; delay: number; color: string; alpha: number };
type Logo = { image: HTMLImageElement; grains: Grain[] };

async function readLogo(index: number): Promise<Logo> {
  const image = new Image();
  image.src = source(index);
  await image.decode();
  const sample = document.createElement("canvas");
  sample.width = width;
  sample.height = height;
  const context = sample.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("2B çizim alanı kullanılamıyor");
  context.drawImage(image, 0, 0, width, height);
  const pixels = context.getImageData(0, 0, width, height).data;
  const grains: Grain[] = [];
  for (let y = 1; y < height; y += 3) {
    for (let x = 1; x < width; x += 3) {
      const i = (y * width + x) * 4;
      const alpha = pixels[i + 3] / 255;
      if (alpha < .18) continue;
      const noise = Math.sin(x * 61.73 + y * 13.11) * 4358.17;
      const jitter = noise - Math.floor(noise);
      grains.push({
        x, y, alpha, color: `rgb(${pixels[i]} ${pixels[i + 1]} ${pixels[i + 2]})`,
        dx: 11 + 48 * jitter, dy: (jitter - .5) * 59 + 7 * Math.sin(x * .045),
        delay: .32 * (x / width) + jitter * .1,
      });
    }
  }
  return { image, grains };
}

function paint(context: CanvasRenderingContext2D, logo: Logo, progress: number, entering: boolean) {
  context.clearRect(0, 0, width, height);
  const dispersion = entering ? 1 - progress : progress;
  context.globalAlpha = clamp(1 - dispersion * 3.3);
  if (context.globalAlpha > 0) context.drawImage(logo.image, 0, 0, width, height);
  const grainOpacity = clamp(dispersion * 7);
  for (const grain of logo.grains) {
    const t = clamp((dispersion - grain.delay) / (1 - grain.delay));
    const offset = t * t;
    context.globalAlpha = (1 - t) * grainOpacity * grain.alpha;
    context.fillStyle = grain.color;
    const size = 2.8 - t * 1.3;
    context.fillRect(grain.x + (entering ? -1 : 1) * grain.dx * offset, grain.y + grain.dy * offset, size, size);
  }
  context.globalAlpha = 1;
}

export default function BrandShowcase() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [pointing, setPointing] = useState(false);
  const [motion, setMotion] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const element = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const entering = useRef(true);
  const cache = useRef(new Map<number, Promise<Logo>>());
  const brand = brands[index];
  const playing = ready && visible && motion && !paused && !pointing;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setMotion(!media.matches);
    preference();
    setReady(true);
    media.addEventListener("change", preference);
    let intersects = true;
    const syncVisibility = () => setVisible(intersects && !document.hidden);
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      intersects = entry.isIntersecting;
      syncVisibility();
    });
    if (element.current) observer?.observe(element.current);
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      observer?.disconnect();
      media.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  useEffect(() => {
    const host = element.current;
    if (!host || !ready || !visible || !motion || pointing || (!playing && !entering.current)) return;
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    let active = true;
    let timer = 0;
    let frame = 0;
    const next = (index + 1) % brands.length;
    function load(i: number) {
      let logo = cache.current.get(i);
      if (!logo) {
        logo = readLogo(i).catch(error => { cache.current.delete(i); throw error; });
        cache.current.set(i, logo);
      }
      return logo;
    }
    function animate(logo: Logo, isEntering: boolean, complete: () => void) {
      const start = performance.now();
      let last = -Infinity;
      host!.dataset.moving = "true";
      context!.setTransform(2, 0, 0, 2, 0, 0);
      const step = (now: number) => {
        if (!active) return;
        const progress = clamp((now - start) / flight);
        if (now - last > 25 || progress === 1) {
          paint(context!, logo, progress, isEntering);
          last = now;
        }
        if (progress < 1) frame = requestAnimationFrame(step);
        else complete();
      };
      step(start);
    }
    const schedule = () => {
      delete host.dataset.moving;
      if (!playing) return;
      timer = window.setTimeout(async () => {
        try {
          const [outgoing] = await Promise.all([load(index), load(next)]);
          if (active) animate(outgoing, false, () => { entering.current = true; setIndex(next); });
        } catch { if (active) setPaused(true); }
      }, hold);
    };
    if (entering.current) {
      entering.current = false;
      load(index).then(logo => { if (active) animate(logo, true, schedule); })
        .catch(() => { if (active) setPaused(true); });
    } else schedule();
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      delete host.dataset.moving;
    };
  }, [index, playing, ready, visible, motion, pointing]);

  return (
    <div className="brand-showcase" ref={element} role="region" aria-label="Motosiklet markaları"
      onFocusCapture={event => { if (event.target.matches(":focus-visible")) setPaused(true); }}>
      <div className="brand-showcase-art">
        <img src={source(index)} width="840" height="228" alt={brand.name} draggable="false" />
        <canvas ref={canvas} width="840" height="228" aria-hidden="true" />
      </div>
      <div className="brand-showcase-controls" role="group" aria-label="Gösterilecek marka">
        {ready && brands.map((item, i) => <button type="button" className="brand-showcase-dot" key={item.slug}
          aria-label={item.name + " logosunu göster"} title={item.name} aria-pressed={index === i}
          onClick={() => { entering.current = true; setPaused(true); setIndex(i); }}><span aria-hidden="true" /></button>)}
        {motion && <button type="button" className="brand-showcase-play"
          aria-label={paused ? "Marka geçişlerini başlat" : "Marka geçişlerini duraklat"}
          title={paused ? "Marka geçişlerini başlat" : "Marka geçişlerini duraklat"}
          onClick={() => setPaused(value => !value)}>
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
        </button>}
      </div>
      <a className="button primary hero-store brand-showcase-store" href={brandStoreUrl(brand)}
        onPointerEnter={event => { if (event.pointerType === "mouse") setPointing(true); }}
        onPointerLeave={() => setPointing(false)}>
        <Store size={17} aria-hidden="true" /> {brand.name} parçalarını incele
      </a>
      <noscript><a className="brand-showcase-all" href="/markalar/">Tüm markaları incele</a></noscript>
    </div>
  );
}

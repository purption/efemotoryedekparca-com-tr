"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import type { JupiterControls } from "./jupiter/viewer";
import type { Motorcycle } from "@/data/motorcycles";
import "./jupiter/viewer.css";

export default function JupiterViewer({ model }: { model?: Motorcycle }) {
  const name = model?.name ?? "TVS Jupiter 125 Disc";
  const variant = model && model.slug !== "tvs-jupiter" ? model : undefined;
  const figureRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controlsRef = useRef<JupiterControls | null>(null);
  const drag = useRef<{ id: number; x: number; y: number; lastX: number; moved: boolean } | null>(null);
  const ignoreClick = useRef(false);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const enlarged = fullscreen || expanded;
  const instructionId = useId();

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    let active = true;
    let started = false;
    let inView = false;
    const abort = new AbortController();
    const updateFullscreen = () => setFullscreen(document.fullscreenElement === figureRef.current);
    document.addEventListener("fullscreenchange", updateFullscreen);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateVisibility = () => controlsRef.current?.setVisible(inView && !document.hidden);
    const updatePreference = () => controlsRef.current?.setReducedMotion(motion.matches);

    function showPoster() {
      if (!active) return;
      controlsRef.current?.dispose();
      controlsRef.current = null;
      setExpanded(false);
      if (document.fullscreenElement === figureRef.current) void document.exitFullscreen().catch(() => {});
      setReady(false);
      setFallback(true);
    }

    async function initialize() {
      if (started || !canvas || !stage) return;
      started = true;
      try {
        if (!canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" })) {
          showPoster();
          return;
        }
        const image = (src: string) => {
          const asset = new Image();
          asset.src = src;
          return asset.decode().then(() => asset).catch(() => undefined);
        };
        const [engine, lighting, opticsAtlas, brandDecal, builder] = await Promise.all([
          import("./jupiter/viewer"),
          fetch("/images/jupiter-studio.hdr", { signal: abort.signal }).then(response => response.ok ? response.arrayBuffer() : null).catch(() => null),
          image("/images/jupiter-optics.webp"),
          image("/images/efe-motor-decal.webp"),
          variant ? import("./jupiter/catalog-model").then(module => module.catalogBuilder(variant.slug)) : undefined,
        ]);
        if (!active) return;
        const viewer = engine.createJupiterViewer(canvas, stage, motion.matches, setPlaying, showPoster, lighting, opticsAtlas, brandDecal, builder);
        if (!viewer) return showPoster();
        controlsRef.current = viewer;
        viewer.setVisible(inView && !document.hidden);
        setReady(true);
      } catch {
        showPoster();
      }
    }

    let preload: IntersectionObserver | undefined;
    let viewport: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      preload = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        preload?.disconnect();
        void initialize();
      }, { rootMargin: "160px" });
      viewport = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        updateVisibility();
      });
      preload.observe(stage);
      viewport.observe(stage);
    } else {
      inView = true;
      void initialize();
    }
    document.addEventListener("visibilitychange", updateVisibility);
    motion.addEventListener("change", updatePreference);
    return () => {
      active = false;
      abort.abort();
      preload?.disconnect();
      viewport?.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
      document.removeEventListener("fullscreenchange", updateFullscreen);
      motion.removeEventListener("change", updatePreference);
      controlsRef.current?.dispose();
      controlsRef.current = null;
    };
  }, [variant]);

  useEffect(() => {
    const figure = figureRef.current;
    if (!expanded || !figure) return;
    // Some mobile browsers and embedded previews disallow native fullscreen.
    // Their top layer still lets the same live canvas fill the window.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (typeof figure.showPopover === "function") {
      figure.setAttribute("popover", "manual");
      try { figure.showPopover(); } catch { figure.removeAttribute("popover"); }
    }
    const close = figure.querySelector<HTMLButtonElement>(".jupiter-fullscreen");
    close?.focus({ preventScroll: true });
    const handleKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setExpanded(false); }
      if (event.key !== "Tab") return;
      const order = figure.querySelectorAll<HTMLElement>('[tabindex="0"], button');
      const first = order[0], last = order[order.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      if (figure.hasAttribute("popover")) { figure.hidePopover(); figure.removeAttribute("popover"); }
      document.body.style.overflow = overflow;
      close?.focus({ preventScroll: true });
    };
  }, [expanded]);

  useEffect(() => { controlsRef.current?.refreshFrame(); }, [enlarged]);

  async function toggleSize() {
    const figure = figureRef.current;
    if (!figure) return;
    if (expanded) { setExpanded(false); return; }
    if (fullscreen) { await document.exitFullscreen(); return; }
    if (document.fullscreenEnabled) {
      try { await figure.requestFullscreen(); return; } catch { /* Use the in-page theatre view. */ }
    }
    setExpanded(true);
  }

  function handleModelKey(event: KeyboardEvent<HTMLDivElement>) {
    if (!controlsRef.current) return;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (!event.repeat) controlsRef.current.togglePlayback();
      return;
    }
    const direction = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (!direction) return;
    event.preventDefault();
    controlsRef.current.rotate(direction * Math.PI / 12);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!controlsRef.current || !event.isPrimary || event.button !== 0) return;
    ignoreClick.current = false;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    gesture.moved ||= Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 5;
    if (!gesture.moved) return;
    const dx = event.clientX - gesture.lastX;
    gesture.lastX = event.clientX;
    ignoreClick.current = true;
    const { clientWidth, clientHeight } = event.currentTarget;
    controlsRef.current?.rotate(dx * Math.PI * 1.7 / Math.min(clientWidth, clientHeight * 1.48));
  }

  return (
    <figure className="jupiter-viewer" aria-label={name + (fallback ? " fotoğrafı" : " temsili üç boyutlu modeli")} data-ready={ready} data-fallback={fallback} data-expanded={expanded} ref={figureRef}>
      <div ref={stageRef} className="jupiter-viewer-stage"
        role={ready ? "button" : undefined} tabIndex={ready ? 0 : undefined}
        aria-label={ready ? `${name} animasyonunu ${playing ? "duraklat" : "oynat"}` : undefined}
        aria-describedby={ready ? instructionId : undefined}
        title={ready ? `Sürükleyerek döndür, tıklayarak ${playing ? "duraklat" : "oynat"}` : undefined}
        onKeyDown={handleModelKey} onPointerDown={startDrag} onPointerMove={moveDrag}
        onClick={event => {
          if (!ignoreClick.current || event.detail === 0) controlsRef.current?.togglePlayback();
          ignoreClick.current = false;
        }}
        onPointerUp={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}>
        {variant ? (
          <img className="jupiter-poster catalog-poster" src={variant.image}
            width="300" height="300" alt={name} fetchPriority="high" draggable={false} />
        ) : <img className="jupiter-poster" src="/images/jupiter-125-poster.webp"
          srcSet="/images/jupiter-125-poster-sm.webp 760w, /images/jupiter-125-poster.webp 1100w"
          sizes="(max-width: 760px) 100vw, (max-width: 1100px) and (orientation: portrait) 100vw, (max-width: 1440px) 86vw, 1100px"
          alt="TVS Jupiter 125 Disc scooter’ın temsili modeli, sol ön görünüm"
          width="1100" height="744" fetchPriority="high" draggable={false} />}
        <canvas ref={canvasRef} className="jupiter-canvas" aria-hidden="true" />
      </div>
      {ready && <button className="jupiter-fullscreen" type="button"
        aria-label={enlarged ? "Tam ekrandan çık" : "Modeli tam ekranda incele"}
        title={enlarged ? "Tam ekrandan çık" : "Modeli tam ekranda incele"}
        onClick={() => void toggleSize()}>
        {enlarged ? <Minimize2 size={17} aria-hidden="true" /> : <Maximize2 size={17} aria-hidden="true" />}
      </button>}
      {ready && <span id={instructionId} className="jupiter-visually-hidden">
        Modeli sürükleyerek veya yön tuşlarıyla döndürebilirsiniz. Animasyonu duraklatmak veya sürdürmek için tıklayın ya da boşluk tuşuna basın.
      </span>}
    </figure>
  );
}

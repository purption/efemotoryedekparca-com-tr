"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Layers3, Maximize2, Minimize2, MoveHorizontal, Pause, Play } from "lucide-react";
import type { JupiterControls, JupiterState } from "./jupiter/viewer";
import "./jupiter/viewer.css";

export default function JupiterViewer() {
  const figureRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controlsRef = useRef<JupiterControls | null>(null);
  const drag = useRef<{ id: number; x: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<JupiterState>({ playing: false, separated: false, percent: 0, partCount: 0 });
  const [fullscreen, setFullscreen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const enlarged = fullscreen || expanded;
  const instructionId = useId();
  const scrubberId = useId();
  const phase = state.percent === 0 ? "Birleşik model" : state.percent === 100 ? `${state.partCount} parça ayrıldı`
    : ["Dış kaporta", "Donanım ve muhafazalar", "Mekanik parçalar", "Bağlantı elemanları"][Math.ceil(state.percent / 25) - 1];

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
    }

    async function initialize() {
      if (started || !canvas || !stage) return;
      started = true;
      try {
        if (!canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" })) return;
        const photo = new Image();
        photo.src = "/images/jupiter-optics.webp";
        const [engine, lighting, opticsAtlas] = await Promise.all([
          import("./jupiter/viewer"),
          fetch("/images/jupiter-studio.hdr", { signal: abort.signal }).then(response => response.ok ? response.arrayBuffer() : null).catch(() => null),
          photo.decode().then(() => photo).catch(() => undefined),
        ]);
        if (!active) return;
        const viewer = engine.createJupiterViewer(canvas, stage, motion.matches, setState, showPoster, lighting, opticsAtlas);
        if (!viewer) return;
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
  }, []);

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
      const order = figure.querySelectorAll<HTMLElement>('[tabindex="0"], button, input');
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

  function rotateWithKeys(event: KeyboardEvent<HTMLDivElement>) {
    const direction = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (!direction || !controlsRef.current) return;
    event.preventDefault();
    controlsRef.current.rotate(direction * Math.PI / 12);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!controlsRef.current || !event.isPrimary || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current || drag.current.id !== event.pointerId) return;
    const dx = event.clientX - drag.current.x;
    drag.current.x = event.clientX;
    controlsRef.current?.rotate(dx * Math.PI * 1.7 / event.currentTarget.clientWidth);
  }

  return (
    <figure className="jupiter-viewer" data-ready={ready} data-expanded={expanded} ref={figureRef}>
      <div ref={stageRef} className="jupiter-viewer-stage"
        role="group" tabIndex={ready ? 0 : undefined}
        aria-label="TVS Jupiter 125 model görünümü"
        aria-describedby={ready ? instructionId : undefined}
        onKeyDown={rotateWithKeys} onPointerDown={startDrag} onPointerMove={moveDrag}
        onPointerUp={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}>
        <img className="jupiter-poster" src="/images/jupiter-125-poster.webp"
          srcSet="/images/jupiter-125-poster-sm.webp 760w, /images/jupiter-125-poster.webp 1100w"
          sizes="(max-width: 760px) 91vw, (max-width: 1440px) 50vw, 700px"
          alt="TVS Jupiter 125 scooter, önden ve yandan görünüm"
          width="1100" height="744" fetchPriority="high" draggable={false} />
        <canvas ref={canvasRef} className="jupiter-canvas" aria-hidden="true" />
      </div>
      {ready && <button className="jupiter-fullscreen" type="button"
        aria-label={enlarged ? "Tam ekrandan çık" : "Modeli tam ekranda incele"}
        title={enlarged ? "Tam ekrandan çık" : "Modeli tam ekranda incele"}
        onClick={() => void toggleSize()}>
        {enlarged ? <Minimize2 size={17} aria-hidden="true" /> : <Maximize2 size={17} aria-hidden="true" />}
      </button>}
      <figcaption className="jupiter-caption">
        <strong>Jupiter 125 Disc · Temsili model</strong>
        {ready && <span className="jupiter-drag-tip" id={instructionId}>
          <MoveHorizontal size={15} aria-hidden="true" /> Sürükleyerek döndür
          <span className="jupiter-visually-hidden"> veya sağ ve sol yön tuşlarını kullan.</span>
        </span>}
      </figcaption>
      <div className="jupiter-tools" role="group" aria-label="Model kontrolleri" aria-hidden={!ready} inert={!ready}>
        <div className="jupiter-rotation">
          <button type="button" aria-label="Modeli sola döndür" title="Sola döndür" onClick={() => controlsRef.current?.rotate(-Math.PI / 8)}>
            <ChevronLeft size={19} aria-hidden="true" />
          </button>
          <span aria-hidden="true">360°</span>
          <button type="button" aria-label="Modeli sağa döndür" title="Sağa döndür" onClick={() => controlsRef.current?.rotate(Math.PI / 8)}>
            <ChevronRight size={19} aria-hidden="true" />
          </button>
        </div>
        <button type="button" className="jupiter-mode" onClick={() => controlsRef.current?.toggleParts()}>
          <Layers3 size={16} aria-hidden="true" /> {state.separated ? "Parçaları birleştir" : "Parçaları ayır"}
        </button>
        <button type="button" className="jupiter-playback" onClick={() => controlsRef.current?.togglePlayback()}
          aria-label={state.playing ? "Animasyonu duraklat" : "Animasyonu oynat"} title={state.playing ? "Animasyonu duraklat" : "Animasyonu oynat"}>
          {state.playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        </button>
      </div>
      <div className="jupiter-scrub" aria-hidden={!ready} inert={!ready}>
        <div>
          <label htmlFor={scrubberId}>Söküm aşaması</label>
          <span aria-hidden="true">{phase} <b>%{state.percent}</b></span>
        </div>
        <input id={scrubberId} type="range" min="0" max="100" step="1" value={state.percent}
          aria-valuetext={`Yüzde ${state.percent}, ${phase}`}
          style={{ backgroundSize: `${state.percent}% 3px, 100% 3px` }}
          onPointerDown={() => controlsRef.current?.seek(state.percent)}
          onChange={event => controlsRef.current?.seek(Number(event.currentTarget.value))} />
      </div>
    </figure>
  );
}

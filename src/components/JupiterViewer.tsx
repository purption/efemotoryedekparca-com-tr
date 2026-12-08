"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Layers3, MoveHorizontal, Pause, Play } from "lucide-react";
import type { JupiterControls, JupiterState } from "./jupiter/viewer";
import "./jupiter/viewer.css";

export default function JupiterViewer() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controlsRef = useRef<JupiterControls | null>(null);
  const drag = useRef<{ id: number; x: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<JupiterState>({ playing: false, separated: false });
  const instructionId = useId();

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    let active = true;
    let started = false;
    let inView = false;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateVisibility = () => controlsRef.current?.setVisible(inView && !document.hidden);
    const updatePreference = () => controlsRef.current?.setReducedMotion(motion.matches);

    function showPoster() {
      if (!active) return;
      controlsRef.current?.dispose();
      controlsRef.current = null;
      setReady(false);
    }

    async function initialize() {
      if (started || !canvas || !stage) return;
      started = true;
      try {
        if (!canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" })) return;
        const { createJupiterViewer } = await import("./jupiter/viewer");
        if (!active) return;
        const viewer = createJupiterViewer(canvas, stage, motion.matches, setState, showPoster);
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
      preload?.disconnect();
      viewport?.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
      motion.removeEventListener("change", updatePreference);
      controlsRef.current?.dispose();
      controlsRef.current = null;
    };
  }, []);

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
    <figure className="jupiter-viewer" data-ready={ready}>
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
    </figure>
  );
}

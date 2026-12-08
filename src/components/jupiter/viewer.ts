import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { createJupiterModel } from "./model";
import { prepareModel, type PoseEnvelope } from "./viewer-batches";

export type JupiterState = { playing: boolean; separated: boolean; percent: number; partCount: number };
export type JupiterControls = {
  rotate: (radians: number) => void;
  toggleParts: () => void;
  togglePlayback: () => void;
  seek: (percent: number) => void;
  setVisible: (value: boolean) => void;
  setReducedMotion: (value: boolean) => void;
  dispose: () => void;
};

const scanStart = 2.4;
const scanDuration = .82;
const openStart = 3.9;
const moveDuration = 5.6;
const closeStart = openStart + moveDuration + 3;
const loopDuration = closeStart + moveDuration + 2;
const viewDirection = new THREE.Vector3(.95, .255, -1).normalize();

function smooth(value: number) {
  const t = THREE.MathUtils.clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

function separationAt(seconds: number) {
  if (seconds < openStart) return 0;
  if (seconds < closeStart) return THREE.MathUtils.clamp((seconds - openStart) / moveDuration, 0, 1);
  return 1 - THREE.MathUtils.clamp((seconds - closeStart) / moveDuration, 0, 1);
}

// Let both the GPU and the animation clock sleep through stationary portions of the loop.
function holdRemaining(seconds: number) {
  if (seconds < scanStart) return scanStart - seconds;
  if (seconds >= scanStart + scanDuration && seconds < openStart) return openStart - seconds;
  if (seconds >= openStart + moveDuration && seconds < closeStart) return closeStart - seconds;
  if (seconds >= closeStart + moveDuration) return loopDuration - seconds + scanStart;
  return 0;
}

function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const studio = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  try {
    // Long softboxes paint legible reflections along curved bodywork and chrome.
    const lightCard = new THREE.Mesh(
      new THREE.PlaneGeometry(5, .52),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(4.6, 5.2, 6), side: THREE.DoubleSide }),
    );
    lightCard.position.set(-2.4, 2.4, 4.1);
    lightCard.lookAt(0, 0, 0);
    studio.add(lightCard);
    return generator.fromScene(studio, .025);
  } finally {
    generator.dispose();
    studio.dispose();
  }
}

function photographedEnvironment(renderer: THREE.WebGLRenderer, data: ArrayBuffer) {
  const source = new HDRLoader().setDataType(THREE.FloatType).parse(data);
  if (!source.data || !source.width || !source.height) throw new Error("Geçersiz stüdyo görüntüsü");
  // The photographed softboxes peak around 66 in linear light. Meter only those
  // emitters so clear lenses retain their etched detail and the room's black flags.
  const pixels = source.data;
  const half = new Uint16Array(pixels.length);
  for (let i = 0; i < pixels.length; i += 4) {
    const luma = .2126 * pixels[i] + .7152 * pixels[i + 1] + .0722 * pixels[i + 2];
    const excess = Math.max(0, luma - 2.4);
    const gain = excess ? (2.4 + excess / (1 + excess / 5.8)) / luma : 1;
    for (let c = 0; c < 3; c++) half[i + c] = THREE.DataUtils.toHalfFloat(pixels[i + c] * gain);
    half[i + 3] = 0x3c00;
  }
  const texture = new THREE.DataTexture(half, source.width, source.height, THREE.RGBAFormat, THREE.HalfFloatType);
  texture.colorSpace = THREE.LinearSRGBColorSpace;
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.flipY = true;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  const generator = new THREE.PMREMGenerator(renderer);
  try { return generator.fromEquirectangular(texture); }
  finally { texture.dispose(); generator.dispose(); }
}

function contactShadow() {
  const surface = document.createElement("canvas");
  surface.width = 128;
  surface.height = 128;
  const context = surface.getContext("2d");
  if (!context) return;
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(0,0,0,.96)");
  gradient.addColorStop(.55, "rgba(0,0,0,.32)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(surface);
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2.24, .81), material);
  plane.rotation.x = -Math.PI / 2;
  plane.renderOrder = -1;
  return plane;
}

function fadeShadowEdges(material: THREE.Material, viewport: { value: THREE.Vector2 }, closeContact = false) {
  material.customProgramCacheKey = () => closeContact ? "tyre-contact-edge" : "studio-shadow-edge";
  material.onBeforeCompile = shader => {
    shader.uniforms.uShadowViewport = viewport;
    shader.fragmentShader = `uniform vec2 uShadowViewport;
${shader.fragmentShader}`.replace("#include <tonemapping_fragment>", `
      vec2 shadowUV = gl_FragCoord.xy / uShadowViewport;
      vec2 edge = min(shadowUV, 1.0 - shadowUV);
      gl_FragColor.a *= smoothstep(0.01, ${closeContact ? "0.032" : "0.13"}, edge.y) * smoothstep(0.01, 0.1, edge.x);
      #include <tonemapping_fragment>`);
  };
}

function addScan(material: THREE.MeshStandardMaterial, progress: { value: number }, viewport: { value: THREE.Vector2 }) {
  const previous = material.onBeforeCompile;
  const previousKey = material.customProgramCacheKey();
  material.customProgramCacheKey = () => previousKey + "/jupiter-inspection-light";
  material.onBeforeCompile = function (shader, renderer) {
    previous.call(this, shader, renderer);
    shader.uniforms.uJupiterScan = progress;
    shader.uniforms.uJupiterViewport = viewport;
    shader.fragmentShader = `uniform float uJupiterScan;
uniform vec2 uJupiterViewport;
${shader.fragmentShader}`.replace("#include <opaque_fragment>", `
    if (uJupiterScan > -1.0) {
      vec2 scanUV = gl_FragCoord.xy / uJupiterViewport;
      float diagonal = (scanUV.x + (1.0 - scanUV.y) * 0.68) / 1.68;
      float distanceToLight = abs(diagonal - uJupiterScan);
      float softBand = 1.0 - smoothstep(0.003, 0.032, distanceToLight);
      float fineBand = 1.0 - smoothstep(0.0, 0.009, distanceToLight);
      float facing = max(dot(normalize(normal), normalize(vec3(-0.36, 0.46, 0.81))), 0.0);
      float glint = pow(facing, 5.0) * (0.45 + 1.6 * metalnessFactor);
      outgoingLight += softBand * vec3(0.13, 0.38, 0.63) * (0.28 + 0.72 * facing)
                     + fineBand * vec3(0.72, 0.88, 1.0) * glint;
    }
      #include <opaque_fragment>`);
  };
}

function cameraFrame(envelope: PoseEnvelope, verticalFov: number, aspect: number, yaw: number) {
  const sinPitch = viewDirection.y;
  const cosPitch = Math.sqrt(1 - sinPitch * sinPitch);
  const azimuth = Math.atan2(viewDirection.x, viewDirection.z) - yaw;
  const sinYaw = Math.sin(azimuth), cosYaw = Math.cos(azimuth);
  const slopeY = Math.tan(THREE.MathUtils.degToRad(verticalFov) / 2) * .95;
  const slopeX = slopeY * aspect;
  let distance = .5;
  for (const p of envelope.corners) {
    const y = p.y - envelope.centerY;
    const toward = p.x * sinYaw + p.z * cosYaw;
    const right = p.x * cosYaw - p.z * sinYaw;
    const up = y * cosPitch - toward * sinPitch;
    distance = Math.max(distance, toward * cosPitch + y * sinPitch + Math.max(Math.abs(right) / slopeX, Math.abs(up) / slopeY));
  }
  return distance;
}

function disposeMeshes(scene: THREE.Scene) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  scene.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
  });
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value instanceof THREE.Texture) textures.add(value);
    }
    material.dispose();
  }
  for (const texture of textures) texture.dispose();
  for (const geometry of geometries) geometry.dispose();
}

export function createJupiterViewer(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  reducedMotion: boolean,
  onState: (state: JupiterState) => void,
  onFailure: () => void,
  studioData: ArrayBuffer | null,
  opticsAtlas?: HTMLImageElement,
): JupiterControls | null {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const compactBudget = window.matchMedia("(pointer: coarse)").matches || navigator.hardwareConcurrency <= 4;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(29, 1, .025, 40);
  const pivot = new THREE.Group();
  const key = new THREE.DirectionalLight(0xfff6e9, 1.75);
  let env: THREE.WebGLRenderTarget | undefined;
  let depth: THREE.MeshDepthMaterial | undefined;
  let resizeObserver: ResizeObserver | undefined;
  let frameId = 0;
  let holdTimer = 0;
  let disposed = false;

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frameId);
    clearTimeout(holdTimer);
    resizeObserver?.disconnect();
    canvas.removeEventListener("webglcontextlost", contextLost);
    disposeMeshes(scene);
    key.shadow.dispose();
    depth?.dispose();
    env?.dispose();
    scene.clear();
    renderer.dispose();
  }

  function contextLost() { onFailure(); }

  try {
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1.10;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    if (studioData) {
      try { env = photographedEnvironment(renderer, studioData); } catch { /* Keep the local softbox setup available. */ }
    }
    canvas.dataset.studio = env ? "hdr" : "procedural";
    env ??= studioEnvironment(renderer);
    scene.environment = env.texture;
    scene.environmentIntensity = .92;
    scene.environmentRotation.y = -.36;
    scene.add(pivot);
    const { root, parts } = createJupiterModel(opticsAtlas);
    pivot.add(root);
    const weights = { value: new THREE.Vector4(0, 0, 0, 0) };
    const prepared = prepareModel(root, parts, weights);
    const { envelopes } = prepared;
    depth = prepared.depth;
    function setParts(amount: number) {
      const tick = amount * 4;
      weights.value.set(smooth(tick), smooth(tick - 1), smooth(tick - 2), smooth(tick - 3));
      renderer.shadowMap.needsUpdate = true;
    }
    const groundY = envelopes[0].groundY - .001;
    const viewport = { value: new THREE.Vector2() };
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: .05, depthWrite: false }));
    fadeShadowEdges(floor.material, viewport);
    floor.receiveShadow = true;
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = groundY - .002;
    scene.add(floor);
    const contact = contactShadow();
    const tyres: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[] = [];
    if (contact) {
      fadeShadowEdges(contact.material, viewport);
      contact.position.y = groundY;
      pivot.add(contact);
      const tyreShadow = contact.material.clone();
      fadeShadowEdges(tyreShadow, viewport, true);
      for (const axleX of [-.6375, .6375]) {
        const footprint = new THREE.Mesh(contact.geometry, tyreShadow);
        footprint.rotation.x = -Math.PI / 2;
        footprint.scale.set(.41 / 2.24, .19 / .81, 1);
        footprint.position.set(axleX, groundY + .0004, 0);
        pivot.add(footprint);
        tyres.push(footprint);
      }
    }

    key.position.set(2.2, 4.8, -3.1);
    key.target.position.set(0, .44, 0);
    key.castShadow = true;
    const shadowResolution = compactBudget ? 640 : 1024;
    key.shadow.mapSize.set(shadowResolution, shadowResolution);
    Object.assign(key.shadow.camera, { left: -2.1, right: 2.1, top: 2.3, bottom: -2, near: .1, far: 10 });
    key.shadow.normalBias = .0025;
    key.shadow.bias = -.0002;
    const rim = new THREE.DirectionalLight(0xe0edff, 1.25);
    rim.position.set(-1.8, 2.4, 2.7);
    const bounce = new THREE.HemisphereLight(0xf0f6fb, 0x595b5c, .26);
    scene.add(key, key.target, rim, bounce);

    const scan = { value: -2 };
    const paintMaterials = new Set<THREE.MeshStandardMaterial>();
    root.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        if (material instanceof THREE.MeshStandardMaterial) paintMaterials.add(material);
      }
    });
    for (const material of paintMaterials) addScan(material, scan, viewport);

    let distances: number[] = [];
    let fittedYaw = NaN;
    let amount = 0;
    let seconds = 0;
    let playing = !reducedMotion;
    let visible = false;
    let dirty = true;
    let previousTime: number | undefined;
    let lastDraw = -Infinity;
    let manual: { from: number; to: number; elapsed: number; duration: number } | null = null;
    let reported: JupiterState | undefined;

    function report() {
      const separated = manual ? manual.to > .5 : amount >= .5;
      const percent = Math.round(amount * 100);
      if (reported?.playing === playing && reported.separated === separated && reported.percent === percent) return;
      reported = { playing, separated, percent, partCount: parts.length };
      onState(reported);
    }

    function draw() {
      if (fittedYaw !== pivot.rotation.y) {
        fittedYaw = pivot.rotation.y;
        distances = envelopes.map(pose => cameraFrame(pose, camera.fov, camera.aspect, fittedYaw));
      }
      const phase = Math.min(3, Math.floor(amount * 4));
      const blend = weights.value.getComponent(phase);
      const y = THREE.MathUtils.lerp(envelopes[phase].centerY, envelopes[phase + 1].centerY, blend);
      const distance = THREE.MathUtils.lerp(distances[phase], distances[phase + 1], blend);
      camera.position.copy(viewDirection).multiplyScalar(distance);
      camera.position.y += y;
      camera.lookAt(0, y, 0);
      const grounding = 1 - smooth(amount / .25);
      floor.visible = grounding > .005;
      floor.material.opacity = grounding * .05;
      if (contact) {
        contact.visible = floor.visible;
        contact.material.opacity = .30 * grounding;
      }
      const tyreContact = 1 - smooth(weights.value.y * 3);
      for (const footprint of tyres) {
        footprint.visible = tyreContact > .005;
        footprint.material.opacity = tyreContact;
      }
      renderer.render(scene, camera);
      lastDraw = performance.now();
      dirty = false;
    }

    function schedule() {
      clearTimeout(holdTimer);
      if (visible && !disposed && !frameId) frameId = requestAnimationFrame(tick);
    }

    function tick(now: number) {
      frameId = 0;
      if (!visible || disposed) return;
      if (compactBudget && (playing || manual) && !dirty && now - lastDraw < 1000 / 33) {
        schedule();
        return;
      }
      const dt = previousTime === undefined ? 0 : (now - previousTime) / 1000;
      previousTime = now;
      let nextAmount = amount;
      let nextScan = scan.value;
      if (manual) {
        manual.elapsed += dt;
        nextAmount = THREE.MathUtils.lerp(manual.from, manual.to, Math.min(1, manual.elapsed / manual.duration));
        if (manual.elapsed >= manual.duration) manual = null;
      } else if (playing) {
        seconds = (seconds + dt) % loopDuration;
        nextAmount = separationAt(seconds);
        nextScan = seconds >= scanStart && seconds < scanStart + scanDuration
          ? (seconds - scanStart) / scanDuration * 1.1 - .05 : -2;
      }
      if (nextAmount !== amount) {
        amount = nextAmount;
        setParts(amount);
        dirty = true;
      }
      if (nextScan !== scan.value) {
        scan.value = nextScan;
        dirty = true;
      }
      if (dirty) draw();
      report();
      const delay = playing ? holdRemaining(seconds) : 0;
      if (delay > .025) holdTimer = window.setTimeout(schedule, delay * 1000);
      else if (playing || manual) schedule();
      else previousTime = undefined;
    }

    function resize() {
      const width = Math.max(1, Math.round(stage.clientWidth));
      const height = Math.max(1, Math.round(stage.clientHeight));
      const dpr = Math.min(window.devicePixelRatio || 1, compactBudget ? 1.4 : 1.65,
        Math.sqrt((compactBudget ? 600000 : 900000) / (width * height)));
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      renderer.getDrawingBufferSize(viewport.value);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      fittedYaw = NaN;
      dirty = true;
      schedule();
    }
    resize();
    draw();
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    canvas.addEventListener("webglcontextlost", contextLost);
    report();

    return {
      rotate(radians) {
        pivot.rotation.y += radians;
        renderer.shadowMap.needsUpdate = true;
        dirty = true;
        schedule();
      },
      toggleParts() {
        const to = (manual ? manual.to > .5 : amount >= .5) ? 0 : 1;
        playing = false;
        scan.value = -2;
        seconds = to === 1 ? openStart + moveDuration : 0;
        if (reducedMotion) {
          amount = to;
          setParts(amount);
          manual = null;
        } else {
          manual = { from: amount, to, elapsed: 0, duration: Math.max(.2, moveDuration * Math.abs(to - amount) * .8) };
        }
        previousTime = undefined;
        dirty = true;
        report();
        schedule();
      },
      togglePlayback() {
        if (manual) {
          seconds = openStart + amount * moveDuration;
          manual = null;
        }
        playing = !playing;
        previousTime = undefined;
        report();
        schedule();
      },
      seek(percent) {
        manual = null;
        playing = false;
        amount = THREE.MathUtils.clamp(percent / 100, 0, 1);
        seconds = openStart + amount * moveDuration;
        scan.value = -2;
        setParts(amount);
        dirty = true;
        previousTime = undefined;
        report();
        schedule();
      },
      setVisible(value) {
        visible = value;
        previousTime = undefined;
        if (!visible) {
          cancelAnimationFrame(frameId);
          clearTimeout(holdTimer);
          frameId = 0;
        } else schedule();
      },
      setReducedMotion(value) {
        reducedMotion = value;
        if (!value) return;
        playing = false;
        manual = null;
        amount = 0;
        seconds = 0;
        scan.value = -2;
        setParts(0);
        dirty = true;
        report();
        schedule();
      },
      dispose,
    };
  } catch (error) {
    dispose();
    throw error;
  }
}

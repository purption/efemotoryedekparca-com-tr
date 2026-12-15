import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { buildJupiter, createVehicleModel, type VehicleBuilder } from "./model";
import { closeEnd, closeStart, holdRemaining, loopDuration, scanDuration, scanStart, stageProgress } from "./inspection-timeline";
import { inspectionDirection as viewDirection, layoutInspection, systems, type InspectionPart, type InspectionViewport } from "./disassembly";
import { prepareModel, type PoseEnvelope } from "./viewer-batches";

export type JupiterControls = {
  rotate: (radians: number) => void;
  togglePlayback: () => void;
  refreshFrame: () => void;
  setVisible: (value: boolean) => void;
  setReducedMotion: (value: boolean) => void;
  dispose: () => void;
};

const wheelStage = systems.findIndex(system => system.id === "runningGear");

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

function addScan(material: THREE.MeshStandardMaterial, progress: { value: number }, frame: { value: THREE.Vector4 }) {
  const previous = material.onBeforeCompile;
  const previousKey = material.customProgramCacheKey();
  material.customProgramCacheKey = () => previousKey + "/jupiter-inspection-light";
  material.onBeforeCompile = function (shader, renderer) {
    previous.call(this, shader, renderer);
    shader.uniforms.uJupiterScan = progress;
    shader.uniforms.uJupiterScanFrame = frame;
    shader.fragmentShader = `uniform float uJupiterScan;
uniform vec4 uJupiterScanFrame;
${shader.fragmentShader}`.replace("#include <opaque_fragment>", `
    if (uJupiterScan > -1.0) {
      vec2 scanUV = (gl_FragCoord.xy - uJupiterScanFrame.xy) / uJupiterScanFrame.zw;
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

function cameraFrame(envelope: PoseEnvelope, verticalFov: number, aspect: number) {
  const sinPitch = viewDirection.y;
  const cosPitch = Math.sqrt(1 - sinPitch * sinPitch);
  const azimuth = Math.atan2(viewDirection.x, viewDirection.z);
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

// Distance needed on each frustum plane for a given angle of the assembled scooter.
function frustumLimits(corners: THREE.Vector3[], centerY: number, yaw: number, slopes: number[]) {
  const sinPitch = viewDirection.y, cosPitch = Math.sqrt(1 - sinPitch * sinPitch);
  const azimuth = Math.atan2(viewDirection.x, viewDirection.z) - yaw;
  const sinYaw = Math.sin(azimuth), cosYaw = Math.cos(azimuth);
  const limits = [-Infinity, -Infinity, -Infinity, -Infinity];
  for (const p of corners) {
    const y = p.y - centerY;
    const toward = p.x * sinYaw + p.z * cosYaw;
    const right = p.x * cosYaw - p.z * sinYaw, up = y * cosPitch - toward * sinPitch;
    const depth = toward * cosPitch + y * sinPitch;
    limits[0] = Math.max(limits[0], depth - right / slopes[0]);
    limits[1] = Math.max(limits[1], depth + right / slopes[1]);
    limits[2] = Math.max(limits[2], depth + up / slopes[2]);
    limits[3] = Math.max(limits[3], depth - up / slopes[3]);
  }
  return limits;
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
  onPlaybackChange: (playing: boolean) => void,
  onFailure: () => void,
  studioData: ArrayBuffer | null,
  opticsAtlas?: HTMLImageElement,
  brandDecal?: HTMLImageElement,
  builder: VehicleBuilder = buildJupiter,
): JupiterControls | null {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const compactBudget = window.matchMedia("(pointer: coarse)").matches || navigator.hardwareConcurrency <= 4;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(29, 1, .025, 160);
  const pivot = new THREE.Group();
  const key = new THREE.DirectionalLight(0xfff6e9, 1.75);
  let env: THREE.WebGLRenderTarget | undefined;
  let depth: THREE.MeshDepthMaterial | undefined;
  let layoutTexture: THREE.DataTexture | undefined;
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
    delete stage.dataset.separated;
    canvas.removeEventListener("webglcontextlost", contextLost);
    disposeMeshes(scene);
    key.shadow.dispose();
    depth?.dispose();
    layoutTexture?.dispose();
    env?.dispose();
    scene.clear();
    renderer.dispose();
  }

  function contextLost() { onFailure(); }

  try {
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = .93;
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
    const { root, parts } = createVehicleModel(builder, opticsAtlas, brandDecal);
    pivot.add(root);
    const weights = { value: new Float32Array(systems.length) };
    const joining = { value: 0 };
    const prepared = prepareModel(root, parts, weights, joining);
    const { envelope } = prepared;
    layoutTexture = prepared.targets;
    // Keep only the measured geometry needed for layout once the model is batched.
    const layoutParts: InspectionPart[] = parts.map(({ center, points, yaw, system, detail, name, fixed }) =>
      ({ center, points, yaw, system, detail, name, fixed }));
    depth = prepared.depth;
    const groundY = envelope.groundY - .001;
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
      const wheels = parts.filter(part => part.system === "runningGear" && part.name.endsWith("yol lastiği"));
      for (const { center } of wheels) {
        const footprint = new THREE.Mesh(contact.geometry, tyreShadow);
        footprint.rotation.x = -Math.PI / 2;
        footprint.scale.set(.41 / 2.24, .19 / .81, 1);
        footprint.position.set(center.x, groundY + .0004, center.z);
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
    const scanFrame = { value: new THREE.Vector4(0, 0, 1, 1) };
    const paintMaterials = new Set<THREE.MeshStandardMaterial>();
    root.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        if (material instanceof THREE.MeshStandardMaterial) paintMaterials.add(material);
      }
    });
    for (const material of paintMaterials) addScan(material, scan, scanFrame);

    let seconds = 0;
    let playing = !reducedMotion;
    let visible = false;
    let dirty = true;
    let previousTime: number | undefined;
    let lastDraw = -Infinity;
    let homeDistance = 1;
    let frustumSlopes = [1, 1, 1, 1];
    let stageWidth = 1, stageHeight = 1;
    let needsLayout = true, immediateLayout = true, hasLayout = false;
    let lastLayout = -Infinity;
    let blendStart = 0;
    let nextTargets: Float32Array | undefined;
    const targetPixels = prepared.targets.image.data as Float32Array;
    const previousTargets = new Float32Array(targetPixels.length);
    const oldFrame = new THREE.Matrix4(), newFrame = new THREE.Matrix4();
    const centerPoint = new THREE.Vector3();
    const figure = stage.closest("figure");
    const hero = stage.closest(".hero");

    function viewportLayout(): InspectionViewport {
      const box = stage.getBoundingClientRect();
      const padding = Math.max(6, Math.min(14, Math.min(stageWidth, stageHeight) * .018));
      const obstacles: NonNullable<InspectionViewport["obstacles"]> = [];
      const controls = [figure?.querySelector(".jupiter-fullscreen")];
      if (!figure?.matches(':fullscreen, [data-expanded="true"]')) controls.push(hero?.querySelector(".hero-copy"), hero?.querySelector(".hero-model-link"));
      for (const control of controls) {
        if (!control) continue;
        const rect = control.getBoundingClientRect();
        if (!rect.width || !rect.height || rect.bottom <= box.top || rect.top >= box.bottom || rect.right <= box.left || rect.left >= box.right) continue;
        obstacles.push({ x: rect.x - box.x - padding, y: rect.y - box.y - padding,
          width: rect.width + 2 * padding, height: rect.height + 2 * padding });
      }
      return { width: stageWidth, height: stageHeight, camera, pivot: pivot.matrixWorld,
        area: { x: padding, y: padding, width: Math.max(1, stageWidth - 2 * padding), height: Math.max(1, stageHeight - 2 * padding) }, obstacles };
    }

    function positionParts(now: number, precompute = false) {
      if (!precompute && !weights.value.some(w => w > 0)) return false;
      if (needsLayout && (immediateLayout || now - lastLayout >= 130)) {
        const next = layoutInspection(layoutParts, viewportLayout());
        if (!hasLayout || immediateLayout) {
          targetPixels.set(next);
          nextTargets = undefined;
          prepared.targets.needsUpdate = true;
        } else {
          previousTargets.set(targetPixels);
          nextTargets = next;
          blendStart = now;
        }
        hasLayout = true;
        needsLayout = immediateLayout = false;
        lastLayout = now;
        renderer.shadowMap.needsUpdate = true;
        dirty = true;
      }
      if (nextTargets) {
        const fraction = THREE.MathUtils.smoothstep(now, blendStart, blendStart + 180);
        for (let i = 0; i < targetPixels.length; i++) targetPixels[i] = THREE.MathUtils.lerp(previousTargets[i], nextTargets[i], fraction);
        if (fraction >= 1) nextTargets = undefined;
        prepared.targets.needsUpdate = true;
        renderer.shadowMap.needsUpdate = true;
        dirty = true;
      }
      return needsLayout || !!nextTargets;
    }

    function keepInspectionCenters(pixels: Float32Array) {
      for (let i = 0; i < layoutParts.length; i++) {
        const part = layoutParts[i];
        if (part.fixed) continue;
        const index = 4 * i;
        centerPoint.fromArray(pixels, index).add(part.center).applyMatrix4(newFrame).sub(part.center);
        pixels[index] = centerPoint.x; pixels[index + 1] = centerPoint.y; pixels[index + 2] = centerPoint.z;
      }
    }

    function frameOrbit() {
      const yaw = pivot.rotation.y;
      const home = frustumLimits(envelope.corners, envelope.centerY, yaw, frustumSlopes);
      const distance = Math.max(homeDistance, ...home);
      camera.position.copy(viewDirection).multiplyScalar(distance);
      camera.position.y += envelope.centerY;
      camera.lookAt(0, envelope.centerY, 0);
      camera.updateMatrixWorld();
      pivot.updateMatrixWorld();
      needsLayout = true;
      renderer.shadowMap.needsUpdate = true;
    }

    function setPose(time: number) {
      let moved = false;
      for (let i = 0; i < weights.value.length; i++) {
        const progress = Math.fround(stageProgress(time, i));
        if (progress === weights.value[i]) continue;
        weights.value[i] = progress;
        moved = true;
      }
      const returning = Number(time >= closeStart && time < closeEnd);
      if (returning !== joining.value) {
        joining.value = returning;
        dirty = true;
      }
      if (moved) {
        const separated = weights.value[0] > .06;
        if (separated !== (stage.dataset.separated === "true")) stage.dataset.separated = String(separated);
        renderer.shadowMap.needsUpdate = true;
        dirty = true;
      }
    }

    function draw() {
      const tyreContact = 1 - THREE.MathUtils.smoothstep(weights.value[wheelStage], 0, .48);
      if (contact) {
        contact.material.opacity = .13 + .17 * tyreContact;
      }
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
      if (compactBudget && playing && !dirty && now - lastDraw < 1000 / 33) {
        schedule();
        return;
      }
      const dt = previousTime === undefined ? 0 : (now - previousTime) / 1000;
      previousTime = now;
      let nextScan = scan.value;
      if (playing) {
        seconds = (seconds + dt) % loopDuration;
        setPose(seconds);
        nextScan = seconds >= scanStart && seconds < scanStart + scanDuration
          ? (seconds - scanStart) / scanDuration * 1.1 - .05 : -2;
      }
      if (nextScan !== scan.value) {
        scan.value = nextScan;
        dirty = true;
      }
      // Prepare the packed texture during the stationary opening, before the
      // light sweep and first extraction need the main thread for animation.
      const arranging = positionParts(now, visible && playing && !hasLayout && seconds < scanStart);
      if (dirty) draw();
      const delay = playing ? holdRemaining(seconds) : 0;
      if (arranging) schedule();
      else if (delay > .025) holdTimer = window.setTimeout(schedule, delay * 1000);
      else if (playing) schedule();
      else previousTime = undefined;
    }

    function resize() {
      const width = Math.max(1, Math.round(stage.clientWidth));
      const height = Math.max(1, Math.round(stage.clientHeight));
      stageWidth = width;
      stageHeight = height;
      immediateLayout = true;
      const style = getComputedStyle(stage);
      const center = parseFloat(style.getPropertyValue("--jupiter-center")) || .5;
      const room = parseFloat(style.getPropertyValue("--jupiter-room")) || .96;
      const usableWidth = width * room;
      const dpr = Math.min(window.devicePixelRatio || 1, compactBudget ? 1.5 : 1.75,
        Math.sqrt((compactBudget ? 950000 : 2550000) / (width * height)));
      if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      renderer.getDrawingBufferSize(viewport.value);
      // Move the principal point without changing the scooter's viewing angle.
      // Optical zoom on narrow screens also preserves the perspective of the poster.
      camera.zoom = Math.min(1, usableWidth / height);
      const fitAspect = usableWidth / (height * camera.zoom);
      homeDistance = cameraFrame(envelope, camera.fov, fitAspect);
      const ySlope = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) / camera.zoom;
      const xSlope = ySlope * width / height;
      const sideRoom = room / 2 + .035;
      frustumSlopes = [2 * xSlope * Math.min(sideRoom, center - .006),
        2 * xSlope * Math.min(sideRoom, 1 - center - .006), ySlope * .98, ySlope * .98];
      camera.setViewOffset(width, height, (.5 - center) * width, 0, width, height);
      frameOrbit();
      const scanHeight = viewport.value.y * camera.zoom;
      const scanWidth = Math.min(viewport.value.x * room, scanHeight);
      scanFrame.value.set(viewport.value.x * center - scanWidth / 2, (viewport.value.y - scanHeight) / 2, scanWidth, scanHeight);
      dirty = true;
      schedule();
    }
    resize();
    draw();
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    for (const selector of [".hero-copy", ".hero-model-link"]) {
      const control = hero?.querySelector(selector);
      if (control) resizeObserver.observe(control);
    }
    canvas.addEventListener("webglcontextlost", contextLost);
    onPlaybackChange(playing);

    return {
      refreshFrame: resize,
      rotate(radians) {
        oldFrame.multiplyMatrices(camera.matrixWorldInverse, pivot.matrixWorld);
        pivot.rotation.y += radians;
        frameOrbit();
        if (hasLayout && weights.value.some(w => w > 0)) {
          // While the visitor drags, keep the current inspection slots in sight.
          // Parts turn in three dimensions about their own centres until their
          // freshly measured silhouettes settle into the updated layout.
          newFrame.multiplyMatrices(camera.matrixWorldInverse, pivot.matrixWorld).invert().multiply(oldFrame);
          keepInspectionCenters(targetPixels);
          if (nextTargets) {
            keepInspectionCenters(previousTargets);
            keepInspectionCenters(nextTargets);
          }
          prepared.targets.needsUpdate = true;
        }
        dirty = true;
        schedule();
      },
      togglePlayback() {
        playing = !playing;
        previousTime = undefined;
        onPlaybackChange(playing);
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
        if (value === reducedMotion) return;
        reducedMotion = value;
        playing = !reducedMotion;
        previousTime = undefined;
        if (reducedMotion) {
          seconds = 0;
          scan.value = -2;
          setPose(0);
          dirty = true;
        }
        onPlaybackChange(playing);
        schedule();
      },
      dispose,
    };
  } catch (error) {
    dispose();
    throw error;
  }
}

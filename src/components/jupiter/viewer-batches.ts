import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { systems, type ModelPart } from "./disassembly";

export type PoseEnvelope = { corners: T.Vector3[]; centerY: number; groundY: number };
type SystemWeights = { value: Float32Array };

function corners(box: T.Box3) {
  const result: T.Vector3[] = [];
  for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) {
    for (const z of [box.min.z, box.max.z]) result.push(new T.Vector3(x, y, z));
  }
  return result;
}

function insertSlice(slices: Map<number, T.Box3>, point: T.Vector3) {
  // Cross-sections retain wheel and mirror silhouettes while keeping camera work bounded.
  const key = Math.floor(point.x * 10) * 4096 + Math.floor(point.y * 10);
  let slice = slices.get(key);
  if (!slice) { slice = new T.Box3(); slices.set(key, slice); }
  slice.expandByPoint(point);
}

// Approximate diffuse occlusion from neighbouring occupied cells in the rest pose.
// Six directional probes are cached per cell; fasteners sharing a cell reuse the result.
function cavityProbe(root: T.Object3D) {
  const cell = .036;
  const box = new T.Box3().setFromObject(root);
  const size = box.getSize(new T.Vector3());
  const nx = Math.ceil(size.x / cell) + 11, ny = Math.ceil(size.y / cell) + 11, nz = Math.ceil(size.z / cell) + 11;
  const origin = box.min.clone().addScalar(-5 * cell);
  const occupied = new Uint8Array(nx * ny * nz);
  const cache = new Uint8Array(occupied.length * 6);
  const point = new T.Vector3();
  const cellAt = (x: number, y: number, z: number) =>
    Math.floor((x - origin.x) / cell) + nx * (Math.floor((y - origin.y) / cell) + ny * Math.floor((z - origin.z) / cell));
  root.traverse(object => {
    if (!(object instanceof T.Mesh) || object.material.transparent) return;
    const points = object.geometry.getAttribute("position");
    for (let i = 0; i < points.count; i++) {
      point.fromBufferAttribute(points, i).applyMatrix4(object.matrixWorld);
      occupied[cellAt(point.x, point.y, point.z)] = 1;
    }
  });
  const step = [1, nx, nx * ny];
  const hemispheres = Array.from({ length: 6 }, (_, side) => {
    const axis = side >> 1;
    const forward = step[axis] * (side % 2 ? -1 : 1);
    const a = step[(axis + 1) % 3], b = step[(axis + 2) % 3];
    return [0, a, -a, b, -b, a + b, a - b, -a + b, -a - b].map(lateral => [2 * forward + lateral, 4 * forward + 2 * lateral]);
  });
  return (x: number, y: number, z: number, ax: number, ay: number, az: number) => {
    const axis = Math.abs(ax) > Math.abs(ay) && Math.abs(ax) > Math.abs(az) ? 0 : Math.abs(ay) > Math.abs(az) ? 1 : 2;
    const side = 2 * axis + Number((axis === 0 ? ax : axis === 1 ? ay : az) < 0);
    const key = cellAt(x, y, z);
    const slot = key * 6 + side;
    if (cache[slot]) return cache[slot];
    let blocked = 0;
    for (const [near, far] of hemispheres[side]) blocked += occupied[key + near] ? 1 : occupied[key + far] ? .52 : 0;
    return cache[slot] = Math.round(255 * (1 - .52 * blocked / 9));
  };
}

type ScalarUniform = { value: number };
function motionShader(material: T.Material, weights: SystemWeights, joining: ScalarUniform, targets: T.DataTexture) {
  const previous = material.onBeforeCompile;
  const previousKey = material.customProgramCacheKey();
  const surface = material instanceof T.MeshStandardMaterial;
  material.customProgramCacheKey = () => previousKey + "/jupiter-inspection-" + Number(surface);
  material.onBeforeCompile = function (shader, renderer) {
    previous.call(this, shader, renderer);
    shader.uniforms.uJupiterStages = weights;
    shader.uniforms.uJupiterJoining = joining;
    shader.uniforms.uJupiterTargets = { value: targets };
    shader.vertexShader = `attribute vec4 aJupiterMotion;
attribute vec4 aJupiterPivot;
attribute float aJupiterPart;
uniform float uJupiterStages[${systems.length}];
uniform float uJupiterJoining;
uniform highp sampler2D uJupiterTargets;
float extraction() {
  float group = floor(aJupiterMotion.w);
  float delay = fract(aJupiterMotion.w);
  float t = clamp((uJupiterStages[int(group)] - delay) / (1.0 - delay), 0.0, 1.0);
  return t*t*t*(t*(t*6.0 - 15.0) + 10.0);
}
vec3 yawAroundY(vec3 p, float t) {
  float yaw = aJupiterPivot.w * t;
  float c = cos(yaw), s = sin(yaw);
  return vec3(c*p.x + s*p.z, p.y, -s*p.x + c*p.z);
}
${surface ? "attribute float aJupiterCavity; varying float vJupiterCavity; varying float vJupiterContactLight;" : ""}
${shader.vertexShader}`.replace("#include <begin_vertex>", `#include <begin_vertex>
      float travel = extraction();
      vec3 pivot = aJupiterPivot.xyz * 2.0;
      vec3 target = texelFetch(uJupiterTargets, ivec2(int(aJupiterPart), 0), 0).xyz;
      // The first control point clears the mount along its service axis.
      // The remaining curve carries the rigid part to its inspection position.
      float lift = min(0.28, length(target) * 0.55) / max(length(aJupiterMotion.xyz), 0.0001);
      vec3 departure = aJupiterMotion.xyz * min(1.0, lift);
      vec3 offset = travel * travel * (3.0 - 2.0 * travel) * target
                  + 3.0 * travel * (1.0 - travel) * (1.0 - travel) * departure;
      transformed = yawAroundY(transformed - pivot, travel) + pivot + offset;
      ${surface ? `vJupiterCavity = mix(aJupiterCavity, 1.0, 0.60 * travel + 0.23 * uJupiterStages[0]);
      vJupiterContactLight = uJupiterJoining * step(0.00001, dot(target,target))
        * smoothstep(0.008, 0.09, travel) * (1.0 - smoothstep(0.10, 0.29, travel));` : ""}`);
    if (surface) {
      shader.vertexShader = shader.vertexShader.replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
        objectNormal = yawAroundY(objectNormal, extraction());
        #ifdef USE_TANGENT
          objectTangent = yawAroundY(objectTangent, extraction());
        #endif`);
      shader.fragmentShader = "varying float vJupiterCavity; varying float vJupiterContactLight;\n" + shader.fragmentShader
        .replace("#include <aomap_fragment>", `#include <aomap_fragment>
          reflectedLight.indirectDiffuse *= vJupiterCavity;
          reflectedLight.indirectSpecular *= mix(1.0, vJupiterCavity, 0.60);`)
        .replace("#include <opaque_fragment>", `
          float edgeLight = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.5);
          outgoingLight += vJupiterContactLight * vec3(0.18, 0.37, 0.57) * (0.05 + edgeLight * (0.48 + metalnessFactor * 0.42));
          #include <opaque_fragment>`);
    }
  };
}

export function prepareModel(root: T.Group, parts: ModelPart[], weights: SystemWeights, joining: ScalarUniform) {
  root.updateWorldMatrix(true, true);
  const cavityAt = cavityProbe(root);
  const rest = new Map<number, T.Box3>();
  const positions = new Float32Array(parts.length * 4);
  const targets = new T.DataTexture(positions, parts.length, 1, T.RGBAFormat, T.FloatType);
  targets.needsUpdate = true;
  const buckets = new Map<string, { material: T.Material; geometries: T.BufferGeometry[]; order: number }>();
  const originals = new Set<T.BufferGeometry>();
  const painted = new Set<T.Material>();
  const point = new T.Vector3();
  for (const [index, part] of parts.entries()) {
    const phase = part.stage + part.delay;
    // Signed normalized shorts allow two metres around the scooter origin.
    const pivot = [part.center.x / 2, part.center.y / 2, part.center.z / 2, part.yaw].map(n => Math.round(n * 32767));
    const slices = new Map<number, T.Box3>();
    // The owner's local translation is applied in its parent's frame.
    const frame = part.object.parent?.matrixWorld ?? new T.Matrix4();
    const offset = part.offset.clone().applyMatrix3(new T.Matrix3().setFromMatrix4(frame));
    part.object.traverse(mesh => {
      if (!(mesh instanceof T.Mesh)) return;
      const mat: T.Material = mesh.material;
      const geo = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
      originals.add(mesh.geometry);
      const position = geo.getAttribute("position");
      const normal = geo.getAttribute("normal");
      const motion = new Float32Array(position.count * 4);
      const pivots = new Int16Array(position.count * 4);
      const occlusion = new Uint8Array(position.count);
      for (let i = 0; i < position.count; i++) {
        point.fromBufferAttribute(position, i);
        insertSlice(slices, point);
        const k = i * 4;
        motion[k] = offset.x; motion[k + 1] = offset.y; motion[k + 2] = offset.z; motion[k + 3] = phase;
        pivots.set(pivot, k);
        occlusion[i] = normal && mat instanceof T.MeshStandardMaterial
          ? cavityAt(point.x, point.y, point.z, normal.getX(i), normal.getY(i), normal.getZ(i)) : 255;
      }
      geo.setAttribute("aJupiterMotion", new T.BufferAttribute(motion, 4));
      geo.setAttribute("aJupiterPivot", new T.BufferAttribute(pivots, 4, true));
      geo.setAttribute("aJupiterPart", new T.BufferAttribute(new Uint16Array(position.count).fill(index), 1));
      geo.setAttribute("aJupiterCavity", new T.BufferAttribute(occlusion, 1, true));
      const signature = [mat.uuid, mesh.renderOrder, !!geo.index, Object.keys(geo.attributes).sort().join("/")].join(":");
      const bucket = buckets.get(signature) ?? { material: mat, geometries: [], order: mesh.renderOrder };
      bucket.geometries.push(geo);
      buckets.set(signature, bucket);
      painted.add(mat);
    });
    for (const slice of slices.values()) for (const corner of corners(slice)) {
      insertSlice(rest, corner);
    }
  }
  root.clear();
  const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
  motionShader(depth, weights, joining, targets);
  for (const mat of painted) motionShader(mat, weights, joining, targets);
  for (const { material, geometries, order } of buckets.values()) {
    const combined = geometries.length > 1 ? mergeGeometries(geometries) : null;
    for (const geometry of combined ? [combined] : geometries) {
      const rendered = new T.Mesh(geometry, material);
      rendered.frustumCulled = false;
      rendered.castShadow = !material.transparent;
      // Upholstery keeps its cavity shading; a broad softbox does not imprint
      // a sharp mirror-stalk silhouette across the seat.
      rendered.receiveShadow = material.userData.receiveStudioShadow !== false;
      rendered.renderOrder = order;
      rendered.customDepthMaterial = depth;
      root.add(rendered);
    }
    if (combined) for (const geometry of geometries) geometry.dispose();
  }
  for (const original of originals) original.dispose();
  const restCorners = [...rest.values()].flatMap(corners);
  const box = new T.Box3().setFromPoints(restCorners);
  const envelope: PoseEnvelope = { corners: restCorners, centerY: (box.min.y + box.max.y) * .5, groundY: box.min.y };
  return { envelope, depth, targets };
}

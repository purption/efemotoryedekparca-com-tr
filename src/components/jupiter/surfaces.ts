import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Point = [number, number, number];
export type Section = [number, number, number, number];
export const v = (p: Point) => new T.Vector3(...p);
export const material = (color: number, metalness = 0, roughness = .45) =>
  new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide });

// Tileable pebbled vinyl, rubber and fine cast metal share a height/roughness texture.
// Height is stored in red and the microsurface roughness in green.
function grainTexture(kind: "vinyl" | "rubber" | "casting") {
  const size = 128;
  const cells = kind === "vinyl" ? 12 : 24;
  const pixels = new Uint8Array(size * size * 4);
  function hash(x: number, y: number, salt: number) {
    let value = Math.imul(x + salt, 374761393) + Math.imul(y, 668265263);
    value = Math.imul(value ^ (value >>> 13), 1274126177);
    return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
  }
  const seeds = Array.from({ length: cells * cells }, (_, i) => [
    .15 + .7 * hash(i % cells, Math.floor(i / cells), 29),
    .15 + .7 * hash(i % cells, Math.floor(i / cells), 97),
  ]);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size * cells, v = y / size * cells;
      let first = Infinity, second = Infinity;
      for (let row = -1; row <= 1; row++) {
        for (let col = -1; col <= 1; col++) {
          const cx = Math.floor(u) + col, cy = Math.floor(v) + row;
          const seed = seeds[((cy + cells) % cells) * cells + (cx + cells) % cells];
          const distance = (cx + seed[0] - u) ** 2 + (cy + seed[1] - v) ** 2;
          if (distance < first) { second = first; first = distance; }
          else if (distance < second) second = distance;
        }
      }
      const ridge = Math.min(1, (Math.sqrt(second) - Math.sqrt(first)) * 4);
      const noise = hash(x, y, 13);
      const offset = (y * size + x) * 4;
      pixels[offset] = 65 + 120 * ridge + 35 * noise;
      pixels[offset + 1] = 158 + 55 * ridge + 35 * noise;
      pixels[offset + 2] = 255;
      pixels[offset + 3] = 255;
    }
  }
  const map = new T.DataTexture(pixels, size, size);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(kind === "vinyl" ? 21 : 12, kind === "vinyl" ? 13 : 10);
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

export function createFinishes(opticsAtlas?: HTMLImageElement, brandDecal?: HTMLImageElement) {
  // The UV islands are rectified from the supplied photographs. Separate crops keep
  // embossed lettering and reflector patterns attached to their physical parts.
  function photoMap(x: number, y: number, width: number, height: number) {
    if (!opticsAtlas) return null;
    const map = new T.Texture(opticsAtlas);
    map.colorSpace = T.SRGBColorSpace;
    map.repeat.set((width - 1) / 512, (height - 1) / 256);
    map.offset.set((x + .5) / 512, 1 - (y + height - .5) / 256);
    map.needsUpdate = true;
    return map;
  }
  const grain = grainTexture("vinyl");
  const leather = new T.MeshPhysicalMaterial({
    color: 0x1d1e20, roughness: .78, roughnessMap: grain, bumpMap: grain, bumpScale: .00065,
    sheen: .28, sheenRoughness: .83, sheenColor: 0x5e5b59, side: T.DoubleSide,
  });
  const rubber = material(0x19191b, 0, .92);
  rubber.bumpMap = rubber.roughnessMap = grainTexture("rubber");
  rubber.bumpScale = .00041;
  const cast = grainTexture("casting");
  const alloy = material(0xa8a6a2, .88, .45);
  alloy.roughnessMap = cast;
  const darkAlloy = material(0x434548, .78, .45);
  darkAlloy.roughnessMap = cast;
  const paintDark = new T.MeshPhysicalMaterial({
    color: 0x373d43, metalness: .49, roughness: .36, clearcoat: .9,
    clearcoatRoughness: .15, ior: 1.52, side: T.DoubleSide,
  });
  const paint = new T.MeshPhysicalMaterial({
    color: 0xe9eae6, metalness: .19, roughness: .33, clearcoat: .93,
    clearcoatRoughness: .17, iridescence: .10, iridescenceIOR: 1.36,
    iridescenceThicknessMinimum: 275, iridescenceThicknessMaximum: 385, ior: 1.52, side: T.DoubleSide,
  });
  const artwork = brandDecal ? new T.Texture(brandDecal) : null;
  if (artwork) {
    artwork.colorSpace = T.SRGBColorSpace;
    artwork.anisotropy = 4;
    artwork.needsUpdate = true;
  }
  const brandPrint = new T.MeshPhysicalMaterial({
    name: "Efe Motor print", map: artwork, color: 0xffffff, metalness: .08, roughness: .37,
    clearcoat: .8, clearcoatRoughness: .18, transparent: true, alphaTest: .025,
    depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  const brandWatermark = brandPrint.clone();
  brandWatermark.name = "Efe Motor watermark";
  brandWatermark.opacity = .55;
  const lens = new T.MeshPhysicalMaterial({
    color: 0xcddce3, roughness: .055, metalness: .04, clearcoat: 1,
    clearcoatRoughness: .035, ior: 1.57, opacity: .105, transparent: true,
    depthWrite: false, side: T.DoubleSide, forceSinglePass: true,
  });
  return {
    paint, paintDark, brandPrint, brandWatermark, leather, rubber, alloy, darkAlloy, lens,
    headOptics: new T.MeshStandardMaterial({ map: photoMap(2,2,250,152), color: 0xc9cdd0, metalness: .22, roughness: .39, side: T.DoubleSide }),
    indicatorOptics: new T.MeshStandardMaterial({ map: photoMap(264,2,242,190), color: 0xc7cacc, metalness: .24, roughness: .38, side: T.DoubleSide }),
    insignia: new T.MeshStandardMaterial({ map: photoMap(4,203,448,50), color: 0xdbdddf, roughness: .37, metalness: .39,
      transparent: true, alphaTest: .28, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }),
    glossBlack: new T.MeshPhysicalMaterial({ color: 0x111419, roughness: .19, clearcoat: .9, clearcoatRoughness: .09, side: T.DoubleSide }),
    satin: material(0x25272a, .015, .55), black: material(0x151618, .015, .73),
    tread: material(0x111214, 0, .93), seam: material(0x3a3735, 0, .85),
    chrome: material(0xe1e3e5, .98, .16), opticChrome: material(0xf2f5f6, .98, .105),
    mirror: material(0xe0e7ea, 1, .048), rotor: material(0xabb0b3, .91, .36),
    white: material(0xd0d5d7, .5, .24), red: material(0x8f1020, .22, .19),
    amber: material(0xc25c0c, .22, .22),
    whiteLed: new T.MeshStandardMaterial({ color: 0xdbdccc, emissive: 0xb1bdc2, emissiveIntensity: .16, roughness: .24, metalness: .28 }),
  };
}
export type Finishes = ReturnType<typeof createFinishes>;

export function mesh(group: T.Object3D, geometry: T.BufferGeometry, finish: T.Material) {
  const object = new T.Mesh(geometry, finish);
  group.add(object);
  return object;
}

function surface(rings: T.Vector3[][], close: boolean) {
  const positions: number[] = [];
  const triangles: number[] = [];
  const count = rings[0].length;
  for (const ring of rings) for (const point of ring) positions.push(point.x, point.y, point.z);
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < count; j++) {
      const current = i * count + j, next = i * count + (j + 1) % count;
      triangles.push(current, current + count, next, next, current + count, next + count);
    }
  }
  if (close) {
    for (const row of [0, rings.length - 1]) {
      const center = new T.Vector3();
      for (const point of rings[row]) center.add(point);
      center.divideScalar(count);
      const index = positions.length / 3;
      positions.push(center.x, center.y, center.z);
      for (let j = 0; j < count; j++) {
        const a = row * count + j, b = row * count + (j + 1) % count;
        if (row === 0) triangles.push(index, a, b);
        else triangles.push(index, b, a);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  const coords:number[]=[];
  for(let i=0;i<rings.length;i++)for(let j=0;j<count;j++)coords.push(i/(rings.length-1),j/count);
  if(close)coords.push(0,.5,1,.5);
  geometry.setAttribute("uv",new T.Float32BufferAttribute(coords,2));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  return geometry;
}

function shaped(value: number, power: number) {
  return Math.sign(value) * Math.pow(Math.abs(value), power);
}

// Each station describes the axis location, two contour bounds and the half-width.
// Interpolate the full perimeter to keep the reflections continuous along the panels.
export function loft(axis: "x" | "y", sections: Section[], power = .8, nose = 0) {
  const count = 40, steps = (sections.length - 1) * 4;
  const lines: T.Vector3[][] = [];
  for (let j = 0; j < count; j++) {
    const angle = (j / count) * Math.PI * 2;
    const points = sections.map(([station, lower, upper, halfWidth]) => {
      const mid = (upper + lower) / 2, rad = (upper - lower) / 2;
      if (axis === "x") return new T.Vector3(station, mid + rad * shaped(Math.sin(angle), power), halfWidth * shaped(Math.cos(angle), power));
      const side = shaped(Math.sin(angle), power);
      return new T.Vector3(mid + rad * shaped(Math.cos(angle), power) - nose * rad * Math.abs(side) ** 2, station, halfWidth * side);
    });
    lines.push(new T.CatmullRomCurve3(points, false, "catmullrom", .36).getPoints(steps));
  }
  const rings=Array.from({length:steps + 1}, (_, i) => lines.map(line => line[i]));
  const geometry=surface(rings,true);
  geometry.userData.crossSections=rings;
  geometry.userData.stationAxis=axis;
  return geometry;
}

// Shell section follows the outside wall, rounded bead, inside wall and the well floor.
export function storageWell(stations: Section[]) {
  const profile = [
    [0, -.57], [.1, -.84], [.3, -.93], [.88, -.99], [.98, -1], [1,-.97],
    [1,-.93], [.965,-.9], [.4,-.81], [.23,-.70], [.185,-.44], [.18,0],
    [.185,.44], [.23,.70], [.4,.81], [.965,.9], [1,.93], [1,.97], [.98,1],
    [.88,.99], [.3,.93], [.1,.84], [0,.57], [-.012,0],
  ];
  const last = (stations.length-1)*4;
  const lines = profile.map(([h,w]) => new T.CatmullRomCurve3(stations.map(([x,bottom,top,width])=>
    new T.Vector3(x, bottom+h*(top-bottom), width*w)), false, "catmullrom", .36).getPoints(last));
  return surface(Array.from({length:last+1},(_,i)=>lines.map(line=>line[i])),true);
}

// A pressed cover bounded by a three-dimensional perimeter, crowned toward its centre.
export function cover(outline: Point[], center: Point, outward: Point, depth: number) {
  const curve = new T.CatmullRomCurve3(outline.map(v), true, "catmullrom", .35);
  const edge = curve.getPoints(outline.length * 4).slice(0, -1);
  const normal = v(outward).normalize(), c = v(center);
  // Match winding to the visible side so normals stay continuous on mirrored panels.
  const tangent = edge[1].clone().sub(edge[0]);
  if (tangent.clone().cross(c.clone().sub(edge[0])).dot(normal) > 0) edge.reverse();
  const shape = [
    [.96, -depth], [1, -depth * .2], [.993, depth * .08], [.92, depth * .28],
    [.72, depth * .65], [.44, depth * .9], [.17, depth], [.009, depth * 1.01],
  ];
  return surface(shape.map(([scale, height]) => edge.map(p => c.clone().lerp(p, scale).addScaledVector(normal, height))), true);
}

export function facePoint(base:T.Mesh, y:number, z:number, offset:number, front=1):Point {
  const rings=base.geometry.userData.crossSections as T.Vector3[][];
  const firstAbove = rings.findIndex(r => r[0].y >= y);
  const section = firstAbove < 0 ? rings.length - 1 : Math.max(1, firstAbove);
  const low=rings[section-1],high=rings[section];
  const t=T.MathUtils.clamp((y-low[0].y)/(high[0].y-low[0].y),0,1);
  const width=T.MathUtils.lerp(low[low.length/4].z,high[high.length/4].z,t);
  const zOnShell=T.MathUtils.clamp(z,-width+.00001,width-.00001);
  let distance=-Infinity;
  for(let i=0;i<low.length;i++){
    const j=(i+1)%low.length;
    const z1=T.MathUtils.lerp(low[i].z,high[i].z,t),z2=T.MathUtils.lerp(low[j].z,high[j].z,t);
    if(zOnShell<Math.min(z1,z2)||zOnShell>Math.max(z1,z2)||z1===z2)continue;
    const x1=T.MathUtils.lerp(low[i].x,high[i].x,t),x2=T.MathUtils.lerp(low[j].x,high[j].x,t);
    distance=Math.max(distance,front*T.MathUtils.lerp(x1,x2,(zOnShell-z1)/(z2-z1)));
  }
  return [front*(distance+offset),y,zOnShell];
}

// Project the entire patch onto the supporting shell, including its interior.
// This retains the lens/body shut lines even along strongly curved surfaces.
export function skinPatch(base:T.Mesh, outline:[number,number][], rise:number, front=1, baseOffset=.001) {
  return curvedPatch(outline,(y,z,height)=>facePoint(base,y,z,baseOffset+rise*height,front),front);
}

// Resolve the lateral skin height at an (x,y) point of a longitudinal moulding.
export function sidePoint(base:T.Mesh,x:number,y:number,offset:number,side=1):Point {
  const rings=base.geometry.userData.crossSections as T.Vector3[][];
  const axis=base.geometry.userData.stationAxis as "x"|"y";
  const cross=axis==="x"?"y":"x",station=axis==="x"?x:y,want=axis==="x"?y:x;
  const firstAbove = rings.findIndex(r => r[0][axis] >= station);
  const idx = firstAbove < 0 ? rings.length - 1 : Math.max(1, firstAbove);
  const low=rings[idx-1],high=rings[idx];
  const t=T.MathUtils.clamp((station-low[0][axis])/(high[0][axis]-low[0][axis]),0,1);
  let depth=-Infinity;
  for(let i=0;i<low.length;i++){
    const j=(i+1)%low.length;
    const p=T.MathUtils.lerp(low[i][cross],high[i][cross],t),q=T.MathUtils.lerp(low[j][cross],high[j][cross],t);
    if(want<Math.min(p,q)||want>Math.max(p,q)||p===q)continue;
    const a=T.MathUtils.lerp(low[i].z,high[i].z,t),b=T.MathUtils.lerp(low[j].z,high[j].z,t);
    depth=Math.max(depth,side*T.MathUtils.lerp(a,b,(want-p)/(q-p)));
  }
  return [x,y,(Number.isFinite(depth)?side*(depth+offset):0)+base.position.z];
}

export function sidePatch(base:T.Mesh,outline:[number,number][],rise:number,side=1) {
  return curvedPatch(outline,(x,y,height)=>sidePoint(base,x,y,.001+rise*height,side),side);
}

function curvedPatch(outline:[number,number][], project:(a:number,b:number,height:number)=>Point, direction:number) {
  const curve=new T.CatmullRomCurve3(outline.map(([y,z])=>new T.Vector3(0,y,z)),true,"catmullrom",.23);
  const edge=curve.getPoints(outline.length*3).slice(0,-1);
  const center=edge.reduce((sum,p)=>sum.add(p),new T.Vector3()).divideScalar(edge.length);
  if(edge[1].clone().sub(edge[0]).cross(center.clone().sub(edge[0])).x*direction>0)edge.reverse();
  const profile=[[1,0],[.98,.40],[.84,.72],[.64,.90],[.38,1],[.012,1]];
  return surface(profile.map(([s,h])=>edge.map(p=>{
    const q=center.clone().lerp(p,s);
    return v(project(q.y,q.z,h));
  })),false);
}

export function tube(group: T.Object3D, finish: T.Material, path: Point[], radius: number, sides = 8, closed = false) {
  const curve = new T.CatmullRomCurve3(path.map(v), closed, "catmullrom", .38);
  return mesh(group, new T.TubeGeometry(curve, Math.max(10, path.length * 3), radius, sides, closed), finish);
}

export function rod(group: T.Object3D, finish: T.Material, a: Point, b: Point, radius: number, endRadius = radius, sides = 14) {
  const start = v(a), end = v(b), direction = end.clone().sub(start);
  const item = mesh(group, new T.CylinderGeometry(endRadius, radius, direction.length(), sides), finish);
  item.position.copy(start.add(end).multiplyScalar(.5));
  item.quaternion.setFromUnitVectors(new T.Vector3(0,1,0), direction.normalize());
  return item;
}

export function oval(group: T.Object3D, finish: T.Material, center: Point, radii: Point) {
  const item = mesh(group, new T.SphereGeometry(1, 20, 12), finish);
  item.position.set(...center);
  item.scale.set(...radii);
  return item;
}

// Batch geometry by finish within each movable assembly, retaining independent transforms
// for the exploded view without a draw call for every fastener, groove or stitch.
export function batch(group: T.Group) {
  group.updateMatrixWorld(true);
  const merged = new Map<T.Material, T.BufferGeometry[]>();
  group.traverse(node => {
    if (!(node instanceof T.Mesh) || Array.isArray(node.material)) return;
    const geometry = node.geometry.applyMatrix4(node.matrixWorld);
    if (!geometry.index) {
      const count = geometry.getAttribute("position").count;
      geometry.setIndex(Array.from({length:count}, (_, i) => i));
    }
    if (!node.material.map && !node.material.bumpMap && !node.material.roughnessMap) geometry.deleteAttribute("uv");
    else if (!geometry.hasAttribute("uv")) {
      const positions = geometry.getAttribute("position");
      const uv = new Float32Array(positions.count * 2);
      for (let i = 0; i < positions.count; i++) {
        uv[i * 2] = positions.getX(i) * 2;
        uv[i * 2 + 1] = (positions.getY(i) + positions.getZ(i)) * 2;
      }
      geometry.setAttribute("uv", new T.BufferAttribute(uv, 2));
    }
    const list = merged.get(node.material) || [];
    list.push(geometry);
    merged.set(node.material, list);
  });
  group.clear();
  for (const [finish, geometries] of merged) {
    const geometry = mergeGeometries(geometries);
    if (geometry) {
      const item = mesh(group, geometry, finish);
      item.castShadow = true;
      item.receiveShadow = true;
    }
    for (const source of geometries) source.dispose();
  }
}

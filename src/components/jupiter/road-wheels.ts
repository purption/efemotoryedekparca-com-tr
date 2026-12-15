import * as T from "three";
import { bolt, opening, plate, ring, transverse, turned, wheelBearing } from "./mechanical-shapes";
import type { AssemblyFactory } from "./disassembly";
import { mesh, rod, tube, type Finishes, type Point } from "./surfaces";
import type { RoadSpec } from "./road-profiles";

const tau = 2 * Math.PI;

// Sweep the tread through alternating chevrons. The grooves are recessed vertices,
// so both the outline of the tyre and the highlights rotate with the wheel.
function casing(radius: number, width: number, rim: number) {
  const section = [
    [rim - .003, -.76], [rim + .01, -.94], [(rim + radius) / 2, -1],
    [radius - .017, -.89], [radius - .007, -.62], [radius - .002, -.29],
    [radius, 0], [radius - .002, .29], [radius - .007, .62],
    [radius - .017, .89], [(rim + radius) / 2, 1], [rim + .01, .94],
    [rim - .003, .76], [rim - .003, -.76],
  ];
  const pitch = [0, .14, .175, .22, .255, .56, .61, .65, .69, .87];
  const count = 36 * pitch.length;
  const positions: number[] = [], triangles: number[] = [], uv: number[] = [];
  for (const [row, [r, z]] of section.entries()) {
    for (let i = 0; i < count; i++) {
      const k = i % pitch.length;
      const a = tau / 36 * (Math.floor(i / pitch.length) + pitch[k] + .46 * Math.abs(z) + .12 * z);
      const cut = k === 2 || k === 3 || ((k === 6 || k === 7) && Math.abs(z) > .25);
      const inner = cut && r >= radius - .017 ? r - .0038 : r;
      positions.push(inner * Math.cos(a), inner * Math.sin(a), width * z);
      uv.push(i / count, row / section.length);
      if (row === 0) continue;
      const left = row * count + i, right = row * count + (i + 1) % count;
      triangles.push(left - count, right - count, right, left - count, right, left);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  return geometry;
}

function disc(assembly: AssemblyFactory, f: Finishes, x: number, y: number, diameter: number, z: number) {
  const front = x > 0;
  const r = diameter / 2;
  const center: Point = [x, y, z];
  const rotor = assembly(front ? "Ön fren diski" : "Arka fren diski", [.14, .1, 4 * z], 2);
  const blade = new T.Shape();
  const bore = new T.Path();
  for (let i = 0; i < 72; i++) {
    const a = tau * i / 72;
    const x = r * Math.cos(a), y = r * Math.sin(a);
    if (i) {
      blade.lineTo(x, y);
      bore.lineTo(x * .71, -y * .71);
    } else {
      blade.moveTo(x, y);
      bore.moveTo(x * .71, -y * .71);
    }
  }
  blade.closePath();
  bore.closePath();
  blade.holes.push(bore);
  for (let i = 0; i < 30; i++) {
    const a = tau * i / 30, pitch = r * (.81 + (i % 2) * .105);
    opening(blade, pitch * Math.cos(a), pitch * Math.sin(a), .0032);
  }
  plate(rotor, f.rotor, center, transverse, blade, .004, 0);
  ring(rotor, f.darkAlloy, center, transverse, .022, .039, .005);
  for (let i = 0; i < 6; i++) {
    const a = tau * i / 6;
    const at = (distance: number, angle: number): Point => [x + distance * Math.cos(angle), y + distance * Math.sin(angle), z];
    const spoke = new T.Shape();
    spoke.moveTo(.027, -.008);
    spoke.lineTo(r * .72, -.001);
    spoke.lineTo(r * .72, .018);
    spoke.lineTo(.027, .007);
    spoke.closePath();
    plate(rotor, f.darkAlloy, center, transverse, spoke, .004).rotation.z = a;
    ring(rotor, f.chrome, at(r * .723, a + .09), transverse, .0035, .0063, .007);
    bolt(rotor, f, at(.031, a), [0, 0, Math.sign(z)], .0042, .011);
  }
  const caliper = assembly(front ? "Ön fren kaliperi" : "Arka fren kaliperi", [-.12, .24, z * 5], 2);
  const cx = x - r * .8, cy = y + r * .45;
  const shape = new T.Shape();
  shape.moveTo(-.024, -.022);
  shape.lineTo(-.011, .038);
  shape.quadraticCurveTo(.007, .054, .025, .016);
  shape.lineTo(.012, -.024);
  shape.quadraticCurveTo(.003, -.036, -.024, -.022);
  plate(caliper, f.darkAlloy, [cx, cy, z - .014], transverse, shape, .032, .003);
  for (const dy of [-.011, .013]) bolt(caliper, f, [cx, cy + dy, z + Math.sign(z) * .019], [0, 0, Math.sign(z)]);
}

function alloySpokes(rim: T.Group, f: Finishes, x: number, y: number, radius: number, count: number) {
  const spoke = new T.Shape();
  spoke.moveTo(.026, -.018);
  spoke.quadraticCurveTo(radius * .63, -.012, radius, -.049);
  spoke.lineTo(radius, -.026);
  spoke.quadraticCurveTo(radius * .69, -.012, radius * .55, .004);
  spoke.lineTo(radius, .041);
  spoke.lineTo(radius, .056);
  spoke.lineTo(.026, .017);
  spoke.closePath();
  for (let i = 0; i < count; i++) {
    const angle = i * tau / count;
    plate(rim, f.satin, [x, y, -.014], transverse, spoke, .028, .0018).rotation.z = angle;
    for (const side of [-1, 1]) {
      const path: Point[] = [[.04, -.012], [.104, -.019], [radius - .007, -.04]].map(([u, v]) =>
        [x + u * Math.cos(angle) - v * Math.sin(angle), y + u * Math.sin(angle) + v * Math.cos(angle), side * .015]);
      tube(rim, f.darkAlloy, path, .0018, 6);
    }
  }
}

export function roadWheel(assembly: AssemblyFactory, f: Finishes, spec: RoadSpec, front: boolean) {
  const x = front ? spec.axle : -spec.axle, y = front ? spec.front : spec.rear;
  const side = front ? 1 : -1, name = front ? "Ön" : "Arka";
  const width = (front ? spec.width * .81 : spec.width) / 2;
  const r = y - Math.min(.101, .052 + width * .56);
  const tire = assembly(name + " yol lastiği", [side * .45, -.14, .19], 1);
  mesh(tire, casing(y, width, r), f.rubber).position.set(x, y, 0);
  const rim = assembly(name + " jant", [side * .36, -.21, -.27], 1);
  const chrome = spec.spokes === 36;
  const color = chrome ? f.chrome : f.satin;
  ring(rim, color, [x, y, 0], transverse, r - .016, r + .004, 1.52 * width, 64);
  for (const s of [-1, 1]) {
    ring(rim, chrome ? f.chrome : f.darkAlloy, [x, y, s * width * .75], transverse, r - .008, r + .006, .006, 64);
    if (spec.stripe) ring(rim, f.paint, [x, y, s * (width * .75 + .003)], transverse, r - .006, r - .002, .0018, 64);
    turned(tire, f.tread, [x, y, 0], transverse, [[r + .008, width * .924 * s], [r + .011, width * .957 * s]], 64);
  }
  ring(rim, color, [x, y, 0], transverse, .017, .041, .078);
  if (chrome) {
    for (let i = 0; i < 36; i++) {
      const a = i * tau / 36, b = a + (i % 2 ? .42 : -.42);
      const z = (i % 4 < 2 ? -1 : 1);
      rod(rim, f.rotor, [x + .035 * Math.cos(a), y + .035 * Math.sin(a), z * .031],
        [x + (r - .011) * Math.cos(b), y + (r - .011) * Math.sin(b), z * .008], .00165, .00165, 5);
    }
  } else alloySpokes(rim, f, x, y, r - .011, spec.spokes);
  const shaft = assembly(name + " teker mili", [side * .14, .04, -.4], 2);
  rod(shaft, f.rotor, [x, y, -.102], [x, y, .102], .009);
  for (const s of [-1, 1]) {
    const bearing = assembly(name + " göbek rulmanı", [side * .18, .02, s * .3], 3);
    wheelBearing(bearing, f, [x, y, s * .031], .009, .018);
    const nut = assembly(name + " aks somunu", [side * .22, .02, s * .42], 3);
    ring(nut, f.chrome, [x, y, s * .099], transverse, .009, .016, .01, 6);
  }
  const rotorDiameter = front ? spec.disc : spec.rearDisc ? .215 : 0;
  if (rotorDiameter) disc(assembly, f, x, y, rotorDiameter, front ? -.054 : .062);
  else {
    const drum = assembly(name + " fren kampanası", [side * .28, .11, -.24], 2);
    rod(drum, f.alloy, [x, y, -.056], [x, y, .056], .068, .068, 36);
    ring(drum, f.darkAlloy, [x, y, -.056], transverse, .058, .065, .004);
    rod(drum, f.rotor, [x - .026, y + .024, -.065], [x - .071, y + .071, -.065], .005);
  }
}

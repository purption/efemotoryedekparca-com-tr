import * as T from "three";
import { mesh, rod, v, type Finishes, type Point } from "./surfaces";

export type MakeAssembly = (name: string, offset: Point, stage?: 0 | 1 | 2 | 3) => T.Group;
export const transverse: Point = [0, 0, 1];
export type Profile = [radius: number, axialDistance: number][];

export function along(center: Point, axis: Point, distance: number): Point {
  const result = v(center).addScaledVector(v(axis).normalize(), distance);
  return [result.x, result.y, result.z];
}

// All turning profiles are measured radially from their axis and axially from their centre.
export function turned(group: T.Group, finish: T.Material, center: Point, axis: Point, profile: Profile, segments = 32) {
  const geometry = new T.LatheGeometry(profile.map(([r, s]) => new T.Vector2(r, s)), segments);
  const item = mesh(group, geometry, finish);
  item.position.set(...center);
  item.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v(axis).normalize());
  return item;
}

export function ring(group: T.Group, finish: T.Material, center: Point, axis: Point, bore: number, radius: number, width: number, segments = radius < .024 ? 20 : 32) {
  const edge = Math.min((radius - bore) * .18, width * .17);
  const h = width / 2;
  return turned(group, finish, center, axis, [
    [bore, -h + edge], [bore + edge, -h], [radius - edge, -h], [radius, -h + edge],
    [radius, h - edge], [radius - edge, h], [bore + edge, h], [bore, h - edge], [bore, -h + edge],
  ], segments);
}

export function opening(shape: T.Shape, x: number, y: number, radius: number) {
  const hole = new T.Path();
  hole.absarc(x, y, radius, 0, Math.PI * 2, true);
  shape.holes.push(hole);
}

export function plate(group: T.Group, finish: T.Material, center: Point, axis: Point, shape: T.Shape, depth: number, bevel = .0007) {
  const item = mesh(group, new T.ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel >= .0005, bevelSegments: 1, bevelSize: bevel, bevelThickness: bevel, curveSegments: 6,
  }), finish);
  item.position.set(...center);
  item.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), v(axis).normalize());
  return item;
}

export function roundedPlate(width: number, height: number, radius: number) {
  const shape = new T.Shape();
  const x = width / 2, y = height / 2, r = Math.min(radius, x, y);
  shape.moveTo(-x + r, -y); shape.lineTo(x - r, -y);
  shape.quadraticCurveTo(x, -y, x, -y + r); shape.lineTo(x, y - r);
  shape.quadraticCurveTo(x, y, x - r, y); shape.lineTo(-x + r, y);
  shape.quadraticCurveTo(-x, y, -x, y - r); shape.lineTo(-x, -y + r);
  shape.quadraticCurveTo(-x, -y, -x + r, -y);
  return shape;
}

export function coil(group: T.Group, finish: T.Material, start: Point, end: Point, radius: number, wire: number, turns: number) {
  const direction = v(end).sub(v(start)), axis = direction.clone().normalize();
  const reference = Math.abs(axis.z) < .8 ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0);
  const first = reference.cross(axis).normalize(), second = axis.clone().cross(first);
  const points = Array.from({ length: Math.ceil(turns * 12) + 1 }, (_, i) => {
    const t = i / Math.ceil(turns * 12), a = t * turns * Math.PI * 2;
    return v(start).addScaledVector(direction, t).addScaledVector(first, radius * Math.cos(a)).addScaledVector(second, radius * Math.sin(a));
  });
  return mesh(group, new T.TubeGeometry(new T.CatmullRomCurve3(points), points.length, wire, 6, false), finish);
}

// The head sits at the supplied point. The thread and flange extend into the receiving part.
export function bolt(group: T.Group, f: Finishes, head: Point, axis: Point, radius = .0045, length = .017) {
  const base = along(head, axis, -length), flange = along(head, axis, -.0012);
  rod(group, f.alloy, base, flange, radius * .49, radius * .49, 8);
  rod(group, f.alloy, flange, head, radius * 1.13, radius * 1.13, 14);
  rod(group, f.chrome, head, along(head, axis, radius * .56), radius, radius * .9, 6);
}

export function wheelBearing(group: T.Group, f: Finishes, center: Point, bore: number, outer: number) {
  ring(group, f.rotor, center, transverse, bore, bore + .0026, .008);
  ring(group, f.rotor, center, transverse, outer - .0024, outer, .008);
  const pitch = (bore + outer) / 2, ball = (outer - bore) * .27;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const item = mesh(group, new T.SphereGeometry(ball, 8, 5), f.chrome);
    item.position.set(center[0] + pitch * Math.cos(a), center[1] + pitch * Math.sin(a), center[2]);
  }
}

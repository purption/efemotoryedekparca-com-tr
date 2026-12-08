import * as T from "three";
import { v, type Point } from "./surfaces";

// Project the print onto the actual painted triangles. The transparent gutter in the
// clamp-to-edge texture leaves only the logo visible, including at the decal boundary.
export function panelPrint(
  panel: T.Mesh,
  ink: T.MeshPhysicalMaterial,
  origin: Point,
  outward: Point,
  width: number,
) {
  if (!ink.map) return;
  const ray = new T.Raycaster(v(origin), v(outward).normalize().negate());
  const hit = ray.intersectObject(panel, false)[0];
  if (!hit?.normal) return;

  // A horizontal tangent and a vertical tangent keep both sides of the bike legible.
  const surfaceNormal = hit.normal.clone().normalize();
  const right = new T.Vector3(0, 1, 0).cross(surfaceNormal).normalize();
  const up = surfaceNormal.clone().cross(right);
  const image = ink.map.image as HTMLImageElement;
  const height = width * image.height / image.width;

  const source = panel.geometry;
  const points = source.getAttribute("position");
  const normals = source.getAttribute("normal");
  const projectedUV = new Float32Array(points.count * 2);
  const distanceFromSurface = new Float32Array(points.count);
  const point = new T.Vector3();

  for (let vertex = 0; vertex < points.count; vertex++) {
    point.fromBufferAttribute(points, vertex).sub(hit.point);
    const offset = vertex * 2;
    projectedUV[offset] = .5 + point.dot(right) / width;
    projectedUV[offset + 1] = .5 + point.dot(up) / height;
    distanceFromSurface[vertex] = point.dot(surfaceNormal);
  }

  const positions: number[] = [];
  const shadingNormals: number[] = [];
  const textureCoords: number[] = [];
  const index = source.index;
  const vertexCount = index?.count ?? points.count;
  const maxDepth = width * .32;

  for (let i = 0; i < vertexCount; i += 3) {
    const first = index?.getX(i) ?? i;
    const second = index?.getX(i + 1) ?? i + 1;
    const third = index?.getX(i + 2) ?? i + 2;
    const u1 = projectedUV[2 * first], u2 = projectedUV[2 * second], u3 = projectedUV[2 * third];
    const v1 = projectedUV[2 * first + 1], v2 = projectedUV[2 * second + 1], v3 = projectedUV[2 * third + 1];
    if (Math.min(u1, u2, u3) > 1 || Math.max(u1, u2, u3) < 0 ||
        Math.min(v1, v2, v3) > 1 || Math.max(v1, v2, v3) < 0) continue;

    // A folded panel can pass through the same projected rectangle twice. A shallow
    // depth limit and matching outward normals keep the print on the selected face.
    const nearestDepth = Math.min(
      Math.abs(distanceFromSurface[first]),
      Math.abs(distanceFromSurface[second]),
      Math.abs(distanceFromSurface[third]),
    );
    if (nearestDepth > maxDepth || point.fromBufferAttribute(normals, first).dot(surfaceNormal) <= .2) continue;

    for (const vertex of [first, second, third]) {
      positions.push(points.getX(vertex), points.getY(vertex), points.getZ(vertex));
      shadingNormals.push(normals.getX(vertex), normals.getY(vertex), normals.getZ(vertex));
      textureCoords.push(projectedUV[2 * vertex], projectedUV[2 * vertex + 1]);
    }
  }

  if (!positions.length) return;
  const patch = new T.BufferGeometry();
  patch.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  patch.setAttribute("normal", new T.Float32BufferAttribute(shadingNormals, 3));
  patch.setAttribute("uv", new T.Float32BufferAttribute(textureCoords, 2));
  panel.add(new T.Mesh(patch, ink));
}

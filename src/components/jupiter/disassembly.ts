import * as T from "three";
import type { Point } from "./surfaces";
import type { InspectionPart } from "./inspection-layout";

export { layoutInspection, type InspectionPart, type InspectionViewport } from "./inspection-layout";

export const systems = [
  { id: "body" }, { id: "saddle" }, { id: "lighting" }, { id: "electrical" },
  { id: "chassis" }, { id: "runningGear" }, { id: "engine" },
] as const;
export type SystemId = (typeof systems)[number]["id"];
export type AssemblyStage = 0 | 1 | 2 | 3;
export type AssemblyFactory = (name: string, offset: Point, detail?: AssemblyStage, system?: SystemId) => T.Group;
export type AssemblyPart = {
  object: T.Group; system: SystemId; stage: number; detail: AssemblyStage; offset: T.Vector3;
};
export type ModelPart = AssemblyPart & InspectionPart & { delay: number };

export function inSystem(factory: AssemblyFactory, system: SystemId): AssemblyFactory {
  return (name, offset, detail, override = system) => factory(name, offset, detail, override);
}
export const inspectionDirection = new T.Vector3(.95, .255, -1).normalize();

// Each occupied cell encloses its actual vertices. Their corners conservatively
// bound the silhouette for any yaw, including the slender cables and head tube.
function supportPoints(object: T.Group, bounds: T.Box3, size: T.Vector3) {
  const cells = new Map<number, T.Box3>();
  const resolution = size.length() > .30 ? 5 : 2;
  const divisions = size.clone().max(new T.Vector3(.001, .001, .001));
  const p = new T.Vector3(), local = new T.Vector3();
  object.traverse(mesh => {
    if (!(mesh instanceof T.Mesh)) return;
    const vertices = mesh.geometry.getAttribute("position");
    for (let i = 0; i < vertices.count; i++) {
      p.fromBufferAttribute(vertices, i).applyMatrix4(mesh.matrixWorld);
      local.copy(p).sub(bounds.min).divide(divisions).multiplyScalar(resolution - .0001).floor();
      const key = local.x + resolution * (local.y + resolution * local.z);
      let cell = cells.get(key);
      if (!cell) { cell = new T.Box3(); cells.set(key, cell); }
      cell.expandByPoint(p);
    }
  });
  const points: T.Vector3[] = [];
  for (const cell of cells.values()) for (const x of [cell.min.x,cell.max.x])
    for (const y of [cell.min.y,cell.max.y]) for (const z of [cell.min.z,cell.max.z]) points.push(new T.Vector3(x,y,z));
  return points;
}

export function planDisassembly(part: AssemblyPart): ModelPart {
  const bounds = new T.Box3().setFromObject(part.object);
  const center = bounds.getCenter(new T.Vector3()), size = bounds.getSize(new T.Vector3());
  const { system, detail, offset } = part;
  const fairing = system === "body" && detail === 0 && size.y > .15;
  const yaw = fairing ? (size.x > size.z ? .84 : -.82) : 0;
  // Release the exterior fasteners before their skins. Opposing panels, hubs
  // and retaining rings clear their mounts at distinct points in the phase.
  const outer = system === "body" || system === "saddle";
  const layer = outer ? (detail === 3 ? 0 : .12 + detail * .05) : detail * .05;
  const side = T.MathUtils.clamp(offset.z * .10 + center.x * .06 + .10, 0, .22);
  const delay = Math.min(.45, layer + side + .04 * Math.abs(Math.sin(center.y * 13 + center.x * 7)));
  return { ...part, name: part.object.name, center, yaw, delay, fixed: offset.lengthSq() === 0,
    points: supportPoints(part.object, bounds, size) };
}

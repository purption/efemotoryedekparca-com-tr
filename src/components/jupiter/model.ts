import * as THREE from "three";
import { batch, createFinishes, v, type Finishes } from "./surfaces";
import { buildWheel } from "./running-gear";
import { buildChassis } from "./scooter-chassis";
import { buildSeatAndTail } from "./seat-and-tail";
import { buildFrontBody } from "./front-body";
import { buildFloor } from "./floor";
import { buildCockpit } from "./cockpit";
import { inSystem, planDisassembly, systems, type AssemblyFactory, type AssemblyPart } from "./disassembly";

export type VehicleBuilder = (assembly: AssemblyFactory, finishes: Finishes) => void;

export function createVehicleModel(builder: VehicleBuilder, opticsAtlas?: HTMLImageElement, brandDecal?: HTMLImageElement) {
  const root = new THREE.Group();
  const parts: AssemblyPart[] = [];
  const finishes = createFinishes(opticsAtlas, brandDecal);

  const assembly: AssemblyFactory = (name, offset, detail = 0, system = "body") => {
    const object = new THREE.Group();
    object.name = name;
    root.add(object);
    parts.push({ object, offset: v(offset), detail, system, stage: systems.findIndex(item => item.id === system) });
    return object;
  };

  builder(assembly, finishes);
  for (const { object } of parts) batch(object);
  return { root, parts: parts.map(planDisassembly) };
}

// Original visual reconstruction from reference photographs. Dimensions in metres.
// TVS published dimensions: https://www.tvsmotor.com/tvs-jupiter-125/disc
export function buildJupiter(assembly: AssemblyFactory, finishes: Finishes) {
  const wheels = inSystem(assembly, "runningGear");
  buildWheel(wheels, finishes, .6375, true);
  buildWheel(wheels, finishes, -.6375, false);
  buildChassis(inSystem(assembly, "chassis"), finishes);
  buildSeatAndTail(inSystem(assembly, "saddle"), finishes);
  buildFloor(assembly, finishes);
  buildFrontBody(assembly, finishes);
  buildCockpit(assembly, finishes);
}

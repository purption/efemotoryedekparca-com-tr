import * as THREE from "three";
import { batch, createFinishes, v } from "./surfaces";
import { buildWheel } from "./running-gear";
import { buildChassis } from "./scooter-chassis";
import { buildSeatAndTail } from "./seat-and-tail";
import { buildFrontBody } from "./front-body";
import { buildFloor } from "./floor";
import { buildCockpit } from "./cockpit";
import { inSystem, planDisassembly, systems, type AssemblyFactory, type AssemblyPart } from "./disassembly";

// Original visual reconstruction from reference photographs. Dimensions in metres.
// TVS published dimensions: https://www.tvsmotor.com/tvs-jupiter-125/disc
export function createJupiterModel(opticsAtlas?: HTMLImageElement, brandDecal?: HTMLImageElement) {
  const root = new THREE.Group();
  root.name = "TVS Jupiter 125";
  const parts: AssemblyPart[] = [];
  const finishes = createFinishes(opticsAtlas, brandDecal);

  const assembly: AssemblyFactory = (name, offset, detail = 0, system = "body") => {
    const object = new THREE.Group();
    object.name = name;
    root.add(object);
    parts.push({ object, offset: v(offset), detail, system, stage: systems.findIndex(item => item.id === system) });
    return object;
  };

  const wheels = inSystem(assembly, "runningGear");
  buildWheel(wheels, finishes, .6375, true);
  buildWheel(wheels, finishes, -.6375, false);
  buildChassis(inSystem(assembly, "chassis"), finishes);
  buildSeatAndTail(inSystem(assembly, "saddle"), finishes);
  buildFloor(assembly, finishes);
  buildFrontBody(assembly, finishes);
  buildCockpit(assembly, finishes);

  for (const { object } of parts) batch(object);
  return { root, parts: parts.map(planDisassembly) };
}

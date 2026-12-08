import * as THREE from "three";
import { batch, createFinishes, v, type Point } from "./surfaces";
import { buildWheel } from "./running-gear";
import { buildChassis } from "./scooter-chassis";
import { buildSeatAndTail } from "./seat-and-tail";
import { buildFrontBody } from "./front-body";
import { buildFloor } from "./floor";
import { buildCockpit } from "./cockpit";
import type { AssemblyStage } from "./exterior";

// Original visual reconstruction from reference photographs. Dimensions in metres.
// TVS published dimensions: https://www.tvsmotor.com/tvs-jupiter-125/disc
export function createJupiterModel(opticsAtlas?: HTMLImageElement, brandDecal?: HTMLImageElement) {
  const root = new THREE.Group();
  root.name = "TVS Jupiter 125";
  const parts: {object: THREE.Group; offset: THREE.Vector3; stage: AssemblyStage}[] = [];
  const finishes = createFinishes(opticsAtlas, brandDecal);

  function assembly(name: string, offset: Point, stage: AssemblyStage = 0) {
    const object = new THREE.Group();
    object.name = name;
    root.add(object);
    parts.push({ object, offset: v(offset), stage });
    return object;
  }

  buildWheel(assembly, finishes, .6375, true);
  buildWheel(assembly, finishes, -.6375, false);
  buildChassis(assembly, finishes);
  buildSeatAndTail(assembly, finishes);
  buildFloor(assembly, finishes);
  buildFrontBody(assembly, finishes);
  buildCockpit(assembly, finishes);

  for (const { object } of parts) batch(object);
  return { root, parts };
}

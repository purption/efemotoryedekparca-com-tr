import * as T from "three";
import { inSystem, type AssemblyFactory } from "./disassembly";
import { buildFloor } from "./floor";
import { ring, transverse } from "./mechanical-shapes";
import { buildWheel } from "./running-gear";
import { buildChassis } from "./scooter-chassis";
import { buildApron, buildControls } from "./scooter-variant-front";
import { scooterProfiles, type ScooterProfile } from "./scooter-variant-profiles";
import { buildRear } from "./scooter-variant-rear";
import { rod, type Finishes } from "./surfaces";
import { motorcycles } from "../../data/motorcycles";

// Bake the proportions into each part before batch() runs. The independent
// outer groups retain unit transforms for selection, explosion and reassembly.
function sizedParts(assembly: AssemblyFactory, p: ScooterProfile, hub?: number): AssemblyFactory {
  return (...args) => {
    const g = new T.Group();
    assembly(...args).add(g);
    if (hub === undefined) {
      g.scale.x = p.length;
      g.position.y = .2334 * (p.wheel - 1);
    } else {
      g.scale.set(p.wheel, p.wheel, 1);
      g.position.x = hub * (p.length - p.wheel);
    }
    return g;
  };
}

function wheels(assembly: AssemblyFactory, f: Finishes, p: ScooterProfile) {
  for (const x of [-.6375, .6375]) {
    const mounted = sizedParts(assembly, p, x);
    buildWheel(mounted, p.style === "tall" ? { ...f, darkAlloy: f.alloy } : f, x, x > 0);
    if (p.multispoke || p.stripe) {
      const spokes = mounted((x > 0 ? "Ön" : "Arka") + " jant takımı", [x, .04, -.23], 2);
      const inset = p.stripe ? f.paintDark.clone() : f.chrome;
      if (p.stripe) inset.color.setHex(p.stripe);
      for (const side of [-1, 1]) {
        ring(spokes, inset, [x, .2334, .042 * side], transverse, .145, .151, .002, 64);
        if (p.multispoke) for (let i = 0; i < 15; i++) {
          const a = i * Math.PI * 2 / 15, b = a + .27 * side;
          rod(spokes, f.chrome, [x + .035 * Math.cos(a), .2334 + .035 * Math.sin(a), side * .031],
            [x + .146 * Math.cos(b), .2334 + .146 * Math.sin(b), side * .019], .0045, .0028, 6);
        }
      }
    }
  }
}

export function buildScooterModel(assembly: AssemblyFactory, f: Finishes, slug: string): void {
  const p = scooterProfiles[slug];
  const bike = motorcycles.find(model => model.slug === slug);
  if (!p || !bike) throw new Error("Bilinmeyen scooter modeli: " + slug);
  const [brand, ...name] = bike.name.split(" ");
  f.paint.color.setHex(p.colour);
  f.paintDark.color.setHex(p.contrast ?? (p.vintage ? p.colour : 0x30343b));
  if (p.saddle) f.leather.color.setHex(p.saddle);
  const shell = sizedParts(assembly, p);
  wheels(inSystem(assembly, "runningGear"), f, p);
  buildChassis(inSystem(shell, "chassis"), f, brand === "TVS");
  buildFloor(shell, p.vintage || p.style === "touring" ? f : { ...f, paint: f.paintDark });
  buildRear(shell, f, p, name.join(" "));
  buildApron(shell, f, p, brand);
  buildControls(shell, f, p);
}

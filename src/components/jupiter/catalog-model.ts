import { buildRoadModel, isRoadModel } from "./road-model";
import { buildScooterModel } from "./scooter-model";
import type { VehicleBuilder } from "./model";

export function catalogBuilder(slug: string): VehicleBuilder {
  const build = isRoadModel(slug) ? buildRoadModel : buildScooterModel;
  return (assembly, finishes) => build(assembly, finishes, slug);
}

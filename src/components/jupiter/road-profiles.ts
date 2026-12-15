// Silhouette and trim presets follow the vehicle in each shop collection image.
// Measurements are visual proportions in metres, not manufacturer specifications.
type Style = "standard" | "classic" | "street" | "sport" | "touring" | "cub" | "trail" | "cruiser" | "moped";
type Lamp = "round" | "square" | "shield" | "twin" | "projector" | "visor";

export type RoadSpec = {
  style: Style; color: number; accent: number; lamp: Lamp;
  axle: number; front: number; rear: number; width: number; spokes: number;
  disc: number; rearDisc: boolean; stripe: boolean;
  saddle: number; tailLift: number; barRise: number; shoulder: number;
};

function profile(style: Style, color: number, accent: number, lamp: Lamp, options: Partial<RoadSpec>): RoadSpec {
  const compact = style === "cub" || style === "moped";
  const sport = style === "street" || style === "sport";
  return {
    style, color, accent, lamp,
    axle: compact ? .612 : .646, front: compact ? .279 : .302,
    rear: compact ? .276 : .303, width: compact ? .079 : sport ? .128 : .099,
    spokes: 5, disc: compact ? .194 : sport ? .275 : .235, rearDisc: sport, stripe: false,
    saddle: compact ? .735 : .77, tailLift: sport ? .128 : .041,
    barRise: compact ? .067 : sport ? .023 : .048, shoulder: sport ? .191 : .151,
    ...options,
  };
}

export const roadSpecs: Readonly<Record<string, RoadSpec>> = {
  "mondial-drift-l": profile("street", 0x23252b, 0x91969c, "shield", { axle: .633, width: .108, rearDisc: false, tailLift: .092 }),
  "mondial-mh-drift": profile("standard", 0xa32222, 0xcac8bc, "visor", { spokes: 6, shoulder: .165, barRise: .062 }),
  "mondial-z-one-serisi": profile("street", 0x1260a2, 0xc2cfde, "twin", { axle: .655, stripe: true, tailLift: .115, spokes: 6 }),
  "mondial-kh": profile("cub", 0xda1823, 0xdddcd2, "square", { disc: 0, spokes: 5, tailLift: .016, shoulder: .159 }),
  "mondial-sfc": profile("cub", 0x128cd2, 0xe1e6e9, "shield", { spokes: 6, barRise: .082, axle: .625, saddle: .753 }),
  "mondial-agk": profile("classic", 0x9c1b1f, 0xead9bb, "square", { axle: .625, disc: 0, front: .306, stripe: true }),
  "mondial-uag": profile("classic", 0x292c30, 0xb1b0aa, "square", { axle: .639, spokes: 6, disc: .222, shoulder: .144 }),
  "mondial-x-treme-maxx": profile("trail", 0x70be35, 0xf2efe3, "shield", { axle: .696, front: .341, rear: .322, width: .117, spokes: 36, rearDisc: true, saddle: .871, tailLift: .082, barRise: .11 }),
  "mondial-mg-superboy": profile("standard", 0xe9edf0, 0x961418, "round", { axle: .63, spokes: 5, stripe: true, shoulder: .144, disc: .215 }),
  "mondial-kt": profile("cruiser", 0x171717, 0xd6af66, "round", { axle: .717, rear: .287, front: .318, width: .135, saddle: .664, tailLift: .123, barRise: .13, shoulder: .17 }),
  "mondial-mr-vulture": profile("standard", 0x252527, 0x9f9d8d, "round", { axle: .651, width: .117, spokes: 7, barRise: .081, shoulder: .162, tailLift: .063 }),
  "mondial-hyena": profile("moped", 0x1f3987, 0xcfe1e5, "round", { axle: .601, rear: .285, spokes: 36, disc: 0, saddle: .717, barRise: .095 }),
  "kuba-tk-03": profile("street", 0x55575b, 0xe86819, "visor", { axle: .641, spokes: 5, width: .102, shoulder: .16, tailLift: .083, rearDisc: false }),
  "kuba-ege": profile("cub", 0xb71922, 0xe6d7c3, "visor", { axle: .621, shoulder: .138, barRise: .047, tailLift: .061 }),
  "kuba-cg": profile("classic", 0xe6ebee, 0x1c448b, "round", { axle: .634, disc: 0, stripe: true, front: .31 }),
  "kuba-cita": profile("classic", 0xc22021, 0xf2c267, "square", { spokes: 36, front: .316, disc: 0, tailLift: .011, shoulder: .143 }),
  "kuba-dragon": profile("classic", 0x363a3d, 0x9c1918, "round", { axle: .622, spokes: 5, disc: .22, barRise: .025, saddle: .755 }),
  "rks-125-r": profile("street", 0x244459, 0x909599, "shield", { axle: .646, width: .112, shoulder: .175, spokes: 6, rearDisc: false, tailLift: .095 }),
  "rks-sniper": profile("cub", 0x75bf2d, 0x11171a, "visor", { axle: .631, spokes: 6, shoulder: .145, disc: .22, barRise: .052 }),
  "tvs-apache-rtr": profile("street", 0x124199, 0xe52e37, "twin", { axle: .679, width: .142, shoulder: .20, spokes: 6, tailLift: .115, disc: .285 }),
  "tvs-raider": profile("street", 0x1677c8, 0xd5dfe6, "projector", { axle: .656, width: .107, rearDisc: false, shoulder: .181, tailLift: .089, spokes: 5 }),
  "bajaj-dominar": profile("street", 0x152537, 0x8b979d, "projector", { axle: .716, saddle: .794, width: .153, shoulder: .207, disc: .321, tailLift: .114 }),
  "bajaj-pulsar-ns-200": profile("street", 0x565965, 0xc9cdd3, "shield", { axle: .681, saddle: .798, width: .136, shoulder: .201, spokes: 6, barRise: .005 }),
  "bajaj-pulsar-rs-200": profile("sport", 0x474950, 0xa4aaaf, "twin", { axle: .678, saddle: .809, barRise: -.009, width: .14, shoulder: .205, spokes: 6 }),
  "bajaj-pulsar-n-250": profile("street", 0x282931, 0xcd3031, "projector", { axle: .678, width: .137, shoulder: .207, stripe: true, disc: .3, tailLift: .103 }),
  "bajaj-pulsar-f-250": profile("touring", 0x2d2f34, 0xc21022, "twin", { axle: .676, width: .138, rearDisc: true, shoulder: .20, tailLift: .132, stripe: true, disc: .3 }),
  "honda-cbf": profile("touring", 0xa02021, 0xcabc8b, "visor", { axle: .651, shoulder: .159, width: .097, tailLift: .084, disc: .241 }),
  "honda-cg-serisi": profile("classic", 0xec5b14, 0xdadada, "round", { axle: .633, spokes: 36, front: .309, disc: 0, barRise: .038 }),
  "honda-titan": profile("standard", 0xb8bac0, 0x6e7884, "round", { axle: .651, spokes: 36, disc: 0, saddle: .782, tailLift: .056 }),
  "yamaha-ybr": profile("standard", 0xb11c27, 0xc6cfd4, "round", { axle: .644, width: .096, stripe: true, tailLift: .065, shoulder: .156 }),
  "yamaha-crypton": profile("cub", 0xad1920, 0xcad5de, "shield", { axle: .619, spokes: 5, width: .088, front: .285, barRise: .055, tailLift: .054 }),
  "arora-kasirga": profile("cub", 0xe81139, 0xf1f1ec, "shield", { axle: .62, stripe: true, width: .086, barRise: .073, saddle: .745, tailLift: .067 }),
};

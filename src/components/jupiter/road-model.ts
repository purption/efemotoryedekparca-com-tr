import * as T from "three";
import { inSystem, type AssemblyFactory } from "./disassembly";
import { buildEngine, crankCenter } from "./engine";
import { bolt, coil, plate, ring, roundedPlate, transverse } from "./mechanical-shapes";
import { oval, rod, tube, type Finishes, type Point } from "./surfaces";
import { roadBody } from "./road-body";
import { roadSpecs, type RoadSpec } from "./road-profiles";
import { roadWheel } from "./road-wheels";

export function isRoadModel(slug: string) {
  return Object.hasOwn(roadSpecs, slug);
}

function chassis(make: AssemblyFactory, f: Finishes, p: RoadSpec, neck: number) {
  const { axle, front, rear, style, saddle, tailLift } = p;
  const low = style === "cub" || style === "moped";
  const mono = ["street", "sport", "touring", "trail"].includes(style);
  const frame = make("Kaynaklı ana şasi", [0, 0, 0]);
  const arm = make("Arka salıncak", [-.21, -.26, .16], 1);
  const forkX = (y: number) => axle + (.356 - axle) * (y - front) / (neck - front);
  const crown = make("Gidon tablası ve maşa köprüsü", [.23, .21, -.07], 1);
  rod(frame, f.satin, [forkX(neck - .163), neck - .163, 0], [.356, neck, 0], .036);
  for (const y of [neck - .164, neck]) {
    rod(crown, f.darkAlloy, [forkX(y), y, -.082], [forkX(y), y, .082], .023);
    ring(crown, f.rotor, [forkX(y), y, 0], [-.43, 1, 0], .018, .038, .018);
  }
  for (const side of [-1, 1]) {
    const z = .084 * side;
    const attach: Point = [-.19, .392, z];
    const steering: Point = [.387, neck - .064, .025 * side];
    const upper: Point = [-axle + .135, saddle + tailLift - .119, z];
    tube(frame, f.satin, [steering, [.20, low ? .563 : .735, .058 * side],
      [-.101, low ? .496 : .619, z], attach], low ? .031 : .025);
    if (!low) tube(frame, f.satin, [steering, [.259, .56, .064 * side], [.171, .264, z],
      [.108, .223, z], [-.104, .223, z], attach], .016);
    tube(frame, f.satin, [attach, upper, [-axle - .086, upper[1] + .04, z]], .014);
    rod(frame, f.satin, [-.113, low ? .49 : .623, z], upper, .016);
    rod(arm, f.darkAlloy, attach, [-axle, rear, side * .088], .027, .018);
    ring(arm, f.rotor, attach, transverse, .013, .028, .03);
    const step = make("Sürücü ayaklığı", [-.05, -.225, .44 * side], 1);
    const footX = low ? -.068 : style === "cruiser" ? .183 : -.121;
    rod(step, f.rotor, [footX, .25, side * .083], [footX, .239, side * .226], .011);
    rod(step, f.rubber, [footX, .239, side * .159], [footX, .239, side * .228], .018);
    const peg = make("Yolcu ayaklığı ve askısı", [-.176, -.141, side * .436], 1);
    const end: Point = [-.337, .383, side * .151];
    rod(peg, f.darkAlloy, [-.202, .44, side * .104], end, .023, .014);
    rod(peg, f.darkAlloy, [-.282, .501, side * .113], end, .016, .012);
    rod(peg, f.rubber, end, [-.379, .447, side * .16], .014);
    bolt(peg, f, [-.337, .383, side * .166], [0, 0, side], .006);
    if (!mono || side === 1) {
      const shock = make(mono ? "Merkezi amortisör" : "Arka amortisör", [-.14, .27, side * .28], 1);
      const at = (t: number): Point => mono
        ? [-.421 + .24 * t, .344 + .259 * t, 0]
        : [-axle + .023 + .112 * t, rear + .019 + (upper[1] - rear - .019) * t, side * .11];
      rod(shock, f.chrome, at(0), at(1), .013);
      rod(shock, mono ? f.darkAlloy : f.chrome, at(.13), at(.94), .022);
      for (const t of [.12, .91]) rod(shock, f.rotor, at(t), at(t + .047), .036);
      const spring = make("Helezon yay", [-.29, .29, side * .25], 2);
      coil(spring, mono ? f.red : f.chrome, at(.153), at(.92), .031, .005, 10);
    }
    const leg = make("Ön maşa alt kovanı", [.29, -.06, .36 * side], 1);
    const shaft = make("Teleskopik maşa borusu", [.31, .19, .28 * side], 2);
    const point = (t: number): Point => [axle + (.356 - axle) * t, front + (neck - front) * t, z];
    rod(leg, f.darkAlloy, point(-.018), point(.451), .019, .024);
    rod(leg, f.satin, point(.437), point(.464), .026);
    rod(leg, f.amber, point(.18), point(.30), .021);
    ring(leg, f.darkAlloy, point(0), transverse, .009, .022, .023);
    rod(shaft, f.chrome, point(.46), point(1.025), .017, .017, 28);
    if (mono) rod(shaft, f.satin, point(.694), point(1), .022);
    rod(shaft, f.alloy, point(1.018), point(1.032), .019, .019, 8);
  }
  rod(frame, f.satin, [-.19, .391, -.089], [-.19, .391, .089], .019);
  if (mono) rod(arm, f.darkAlloy, [-.42, .346, -.088], [-.42, .346, .088], .018);
  const line = make("Ön fren hattı", [.31, .063, -.45], 2);
  tube(line, f.black, [[axle - .071, front + .05, -.08], [forkX(.64) - .036, .64, -.109],
    [.37, neck - .068, -.105], [.367, neck + .08, -.169], [.327, neck + p.barRise, -.22]], .0046);
  const stand = make("Yan sehpa", [-.15, -.33, -.15], 1);
  rod(stand, f.satin, [-.169, .238, -.1], [-.338, .239, -.112], .009);
  oval(stand, f.darkAlloy, [-.333, .24, -.114], [.023, .007, .018]);
}

function drive(make: AssemblyFactory, f: Finishes, p: RoadSpec, low: boolean) {
  const x = low ? -.061 : .017;
  const y = low ? .334 : .356;
  // Share the cutaway single cylinder and its internal parts. The Cub uses
  // a nearly horizontal barrel. A tank motorcycle has an upright barrel.
  const matrix = new T.Matrix4().makeTranslation(x, y, 0)
    .multiply(new T.Matrix4().makeRotationZ(low ? -.098 : 1.044))
    .multiply(new T.Matrix4().makeScale(low ? 1.24 : 1.43, low ? 1.24 : 1.43, 1.19))
    .multiply(new T.Matrix4().makeTranslation(-crankCenter[0], -crankCenter[1], 0));
  const intake = new T.Matrix4().makeTranslation(low ? .306 : .248, low ? .097 : .197, .083);
  const groups: T.Group[] = [];
  buildEngine((...args) => {
    const group = make(...args);
    groups.push(group);
    return group;
  }, f);
  for (const group of groups) {
    const airbox = /^(Hava filtresi|Kâğıt hava|Hava kutusu)/.test(group.name);
    for (const child of group.children) child.applyMatrix4(airbox ? intake : matrix);
  }
  const pipe = make("Hava emiş hortumu", [-.04, .24, -.19], 1);
  const inlet = new T.Vector3(-.301, .419, -.014).applyMatrix4(matrix);
  const outlet = new T.Vector3(-.307, .419, -.019).applyMatrix4(intake);
  tube(pipe, f.black, [inlet.toArray(), [inlet.x - .029, inlet.y + .019, .055], outlet.toArray()], .017);
  const casting = make("Şanzıman kutusu", [-.12, -.18, .22], 1);
  plate(casting, f.darkAlloy, [x - .064, y, -.081], transverse, roundedPlate(.222, .159, .047), .166, .004);
  for (const side of [-1, 1]) {
    const cover = make("Debriyaj ve karter yan kapağı", [.15, -.21, .44 * side], 1);
    const radius = low ? .081 : .099;
    rod(cover, f.darkAlloy, [x, y, side * .078], [x, y, side * .116], radius, radius * .9, 52);
    ring(cover, f.rotor, [x, y, side * .116], transverse, radius * .66, radius * .71, .004);
    oval(cover, f.darkAlloy, [x, y, side * .115], [radius * .65, radius * .65, .009]);
    const offset = side * .091;
    for (let i = 0; i < 3; i++) {
      const h = y + .016 * i;
      rod(cover, f.darkAlloy, [x - .151, h + .018, offset], [x - .063, h, side * .107], .0052);
    }
    rod(cover, f.rotor, [x - .127, y + .055, offset], [x - .091, y + .08, offset], .016, .021);
    rod(cover, f.black, [x - .091, y + .08, offset], [x - .083, y + .089, offset], .024, .022, 8);
    for (const i of [-1, 0, 1]) {
      const len = .025 - .006 * Math.abs(i);
      rod(cover, f.rotor, [x - len, y + i * .007, side * .124], [x + len, y + i * .007, side * .124], .0018);
    }
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      bolt(cover, f, [x + radius * .82 * Math.cos(angle), y + radius * .82 * Math.sin(angle), side * .119],
        [0, 0, side], .0045);
    }
  }
  if (!low) {
    const hose = make("Motor havalandırma hattı", [.11, .085, -.218], 1);
    tube(hose, f.black, [[.046, .624, -.044], [.058, .642, -.079], [.008, .64, -.105],
      [-.055, .573, -.108], [-.088, .493, -.102], [-.078, .444, -.092]], .006);
    rod(hose, f.rotor, [.034, .645, -.092], [.052, .639, -.077], .008);
    const line = make("Marş rölesi ve besleme kablosu", [-.101, .156, -.379], 2, "electrical");
    tube(line, f.black, [[-.183, .56, -.093], [-.114, .519, -.105], [-.051, .47, -.103], [.026, .445, -.079]], .005);
    rod(line, f.darkAlloy, [-.114, .519, -.105], [-.086, .499, -.104], .018);
    ring(line, f.chrome, [-.114, .519, -.105], [.88, -.61, 0], .009, .019, .004);
  }
  const sprocket = make("Arka zincir dişlisi", [-.41, -.12, -.23], 2);
  const rear = -p.axle, z = -.078;
  const r = low ? .083 : .095;
  ring(sprocket, f.rotor, [rear, p.rear, z], transverse, r - .021, r, .007, 56);
  ring(sprocket, f.darkAlloy, [rear, p.rear, z], transverse, .016, .046, .014);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    const at = (s: number): Point => [rear + s * Math.cos(a), p.rear + s * Math.sin(a), z];
    rod(sprocket, f.rotor, at(.039), at(r - .01), .007);
    bolt(sprocket, f, at(.034), [0, 0, -1], .006);
  }
  const chain = make("Tahrik zinciri", [-.29, -.22, -.21], 1);
  const path: Point[] = [];
  for (const sign of [-1, 1]) {
    const radius = sign === -1 ? r : .042;
    const cx = sign === -1 ? rear : x - .12, cy = sign === -1 ? p.rear : y;
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * i / 14;
      path.push([cx + sign * radius * Math.sin(a), cy - sign * radius * Math.cos(a), z]);
    }
  }
  const track = new T.CurvePath<T.Vector3>();
  path.forEach((pt, i) => track.add(new T.LineCurve3(new T.Vector3(...pt), new T.Vector3(...path[(i + 1) % path.length]))));
  const links = track.getSpacedPoints(90);
  for (let i = 1; i < links.length; i++) {
    const [lx, ly] = links[i].toArray();
    rod(chain, f.darkAlloy, links[i - 1].toArray(), links[i].toArray(), .006, .006, 6);
    rod(chain, f.rotor, [lx, ly, z - .007], [lx, ly, z + .007], .0037, .0037, 6);
  }
  const shield = make("Zincir muhafazası", [-.21, .1, -.3]);
  rod(shield, f.satin, [rear - .03, p.rear + r + .021, z], [-.151, y + .066, z], .014, .021, 6);
  const exhaust = make("Egzoz manifoldu", [.192, -.19, .29], 1);
  const chrome = ["classic", "cruiser", "moped"].includes(p.style);
  tube(exhaust, chrome ? f.chrome : f.darkAlloy, [low ? [.14, .351, .019] : [.108, .566, .02],
    [.203, low ? .289 : .48, .056], [.18, .25, .106], [.092, .202, .123], [-.315, .206, .144]], .021, 16);
  const muffler = make("Egzoz susturucusu", [-.26, -.12, .368], 1);
  const at = (t: number): Point => [-.269 - t * (p.axle - .149), .207 + t * (chrome ? .095 : .211), .14 + t * .043];
  rod(muffler, f.rotor, at(0), at(.207), .023, .056, 24);
  rod(muffler, chrome ? f.chrome : f.satin, at(.2), at(.952), .056, .067, 24);
  rod(muffler, f.rotor, at(.95), at(1), .066, .049, 24);
  rod(muffler, f.black, at(1), at(1.023), .033, .032, 20);
  const guard = make("Egzoz ısı kalkanı", [-.141, -.149, .466]);
  const start = at(.24), end = at(.88);
  rod(guard, f.alloy, [start[0], start[1], start[2] + .044], [end[0], end[1], end[2] + .049], .021, .035, 8);
}

export function buildRoadModel(assembly: AssemblyFactory, f: Finishes, slug: string): void {
  if (!isRoadModel(slug)) throw new Error("Bilinmeyen motosiklet modeli " + slug);
  const spec = roadSpecs[slug];
  const neck = spec.style === "trail" ? .99 : spec.style === "cruiser" ? .885 : .931;
  f.paint.color.setHex(spec.color);
  const wheels = inSystem(assembly, "runningGear");
  roadWheel(wheels, f, spec, true);
  roadWheel(wheels, f, spec, false);
  chassis(inSystem(assembly, "chassis"), f, spec, neck);
  drive(inSystem(assembly, "engine"), f, spec, spec.style === "cub" || spec.style === "moped");
  roadBody(assembly, f, spec, neck);
}

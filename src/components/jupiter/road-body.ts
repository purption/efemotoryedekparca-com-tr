import * as T from "three";
import type { AssemblyFactory } from "./disassembly";
import { panelPrint } from "./livery";
import { bolt, plate, ring, roundedPlate } from "./mechanical-shapes";
import type { RoadSpec } from "./road-profiles";
import {
  cover, loft, mesh, oval, rod, sidePatch, sidePoint, tube,
  type Finishes, type Point, type Section,
} from "./surfaces";

const sides = [-1, 1];
const front: Point = [1, 0, 0];
const up: Point = [0, 1, 0];

function tail(make: AssemblyFactory, f: Finishes, p: RoadSpec, accent: T.Material) {
  const { style, axle, saddle: y, tailLift } = p;
  const high = tailLift > .08 && style !== "cruiser";
  const low = style === "cub" || style === "moped";
  const last = high ? -.716 : -axle - .112;
  const top = y + tailLift;
  const nose = low ? -.025 : style === "cruiser" ? -.108 : style === "trail" ? .043 : -.073;
  const width = style === "trail" ? .097 : low ? .137 : .149;
  const base = make("Sele altı kuyruk grenajı", [-.3, .21, .2]);
  const shell = mesh(base, loft("x", [
    [last - .068, top - .105, top - .073, .071],
    [last, top - .141, top - .06, width * .79],
    [last + .19, top - .159, top - .072, width * .97],
    [-.33, y - .192, y - .054, width],
    [-.194, low ? .398 : .419, y - .04, width * .91],
    [nose - .02, low ? .394 : .508, y - .051, width * .79],
    [nose + .043, low ? .414 : y - .114, low ? .485 : y - .059, .072],
  ], high ? .59 : .72), style === "classic" ? f.satin : f.paint);
  const seat = make("Sürücü selesi ve döşemesi", [.022, .54, -.079], 0, "saddle");
  const stations: Section[] = [
    [last, top - .078, top - .045, .067],
    [last + .031, top - .098, top - .001, width * .84],
    [-.53, top - .107, top, width],
    [-.416, y - .072 + tailLift * .43, y + tailLift * .79, width * 1.025],
    [-.31, y - .091, y + .005, width],
    [-.201, y - .088, y, width * .86],
    [nose - .026, y - .066, y + (low ? -.001 : .043), width * .627],
    [nose, y - .028, y + (low ? -.015 : .044), .061],
  ];
  const leather = mesh(seat, loft("x", stations, .58), f.leather);
  if (style === "classic" || style === "moped") {
    for (let i = 0; i < 7; i++) {
      const x = last + .07 + .052 * i;
      const t = top - Math.max(0, x + .5) * tailLift * 3;
      tube(seat, f.seam, [[x, t - .029, -.137], [x, t - .002, -.098],
        [x, t + .001, 0], [x, t - .002, .098], [x, t - .029, .137]], .0017);
    }
  }
  for (const s of sides) {
    const stitch = stations.map(([x, bottom, t]) => sidePoint(leather, x, t * .85 + bottom * .15, .001, s));
    tube(seat, f.seam, stitch, .0019);
    mesh(base, sidePatch(shell, [
      [last + .033, top - .116], [last + .169, top - .132], [-.374, y - .114],
      [-.299, y - .14], [-.374, y - .089], [last + .169, top - .112],
    ], .002, s), accent);
    const panel = make("Şasi yan kapağı", [-.114, .128, .437 * s]);
    const outline: Point[] = [[-.339, y - .127, width * s], [-.181, y - .097, width * .964 * s],
      [nose + .014, y - .079, width * .789 * s], [-.13, .466, .115 * s], [-.208, .483, .117 * s]];
    mesh(panel, cover(outline, [-.181, .581, (width + .014) * s], [0, 0, s], .006),
      style === "classic" ? f.paint : f.satin);
    bolt(panel, f, [-.233, y - .132, (width + .006) * s], [0, 0, s]);
    if (high) {
      for (let i = 0; i < 3; i++) rod(panel, f.darkAlloy, [-.247, y - .17 - i * .012, (width + .012) * s],
        [-.152, y - .145 - i * .018, (width + .011) * s], .004, .002);
    }
  }
  if (!high || style === "trail") {
    const rail = make("Yolcu tutamağı", [-.35, .337, -.095], 1, "saddle");
    tube(rail, style === "classic" || style === "cruiser" ? f.chrome : f.darkAlloy,
      [[-.51, top - .127, -.116], [last, top - .059, -.134], [last - .072, top + .012, -.096],
        [last - .075, top + .014, .096], [last, top - .059, .134], [-.51, top - .127, .116]], .012);
    if (style === "moped" || style === "classic") {
      for (const s of sides) {
        rod(rail, f.chrome, [last - .06, top, s * .069], [last - .163, top, s * .069], .008);
      }
      for (let i = 0; i < 4; i++) {
        const x = last - .084 - i * .027;
        rod(rail, f.chrome, [x, top, -.069], [x, top, .069], .006);
      }
    }
    if (style === "cruiser") {
      for (const s of sides) rod(rail, f.chrome, [last - .069, top, s * .062], [last - .113, top + .157, s * .062], .013);
      oval(rail, f.leather, [last - .096, top + .117, 0], [.045, .089, .117]);
    }
  }
  const lamp = make("Arka stop lambası", [-.49, .104, -.119], 0, "lighting");
  mesh(lamp, loft("x", [[last - .09, top - .126, top - .084, .056],
    [last - .061, top - .144, top - .081, .096], [last + .018, top - .147, top - .111, .101]], .55), f.red);
  const guard = make("Arka çamurluk ve plakalık", [-.36, -.08, .14]);
  mesh(guard, loft("x", [[-axle - .289, .391, .422, .071], [-axle - .269, .452, .49, .075],
    [-axle - .185, .566, .602, .079], [last - .011, top - .173, top - .113, .076],
    [-axle + .151, top - .174, top - .129, .074]], .73), f.black);
  plate(guard, f.satin, [-axle - .257, .501, 0], [-.855, .52, 0], roundedPlate(.12, .159, .012), .009);
  for (const s of sides) {
    const lamp = make("Arka sinyal", [-.44, .085, s * .242], 1, "lighting");
    rod(lamp, f.black, [last - .044, top - .121, s * .058], [last - .064, top - .135, s * .156], .009);
    oval(lamp, f.darkAlloy, [last - .067, top - .135, s * .164], [.03, .021, .039]);
    oval(lamp, f.amber, [last - .083, top - .135, s * .164], [.021, .019, .034]);
  }
}

function bodywork(make: AssemblyFactory, f: Finishes, p: RoadSpec, accent: T.Material) {
  const { style, shoulder: w, saddle } = p;
  if (style === "moped" || style === "cub") {
    const cowl = make("Orta gövde ve basamak grenajı", [.14, .213, -.26]);
    const moped = style === "moped";
    const body = mesh(cowl, loft("x", [
      [-.207, .414, saddle - .046, .096], [-.071, .387, saddle - .012, .123],
      [-.007, .389, .57, .092], [.094, .383, .498, .07],
      [.157, .419, .531, .071], [.246, .48, .677, .069],
      [.329, .574, .82, .085], [.41, .737, .83, .047],
    ], .654), f.paint);
    for (const s of sides) {
      mesh(cowl, sidePatch(body, [[-.16, .529], [.109, .451], [.264, .56],
        [.125, .421], [.047, .41], [-.117, .48]], .002, s), accent);
      panelPrint(body, f.brandPrint, [-.068, .549, s * .42], [0, 0, s], .088);
    }
    const shield = make("Ön bacak siperi", [.327, .106, .27]);
    const section = mesh(shield, loft("y", [
      [.414, .203, .269, .069], [.516, .204, .329, w * .94],
      [.637, .267, .421, w], [.734, .278, .489, w * .964],
      [.835, .299, .466, w * .82], [.916, .301, .423, w * .553],
      [.946, .319, .403, .057],
    ], .673, .7), moped ? f.white : f.paint);
    for (const s of sides) {
      mesh(shield, sidePatch(section, [[.294, .734], [.378, .818], [.419, .76],
        [.364, .706], [.29, .576], [.322, .703]], .005, s), accent);
    }
    return;
  }
  const sports = ["street", "sport", "touring"].includes(style);
  const y = style === "cruiser" ? .824 : style === "trail" ? .979 : sports ? .943 : .903;
  const tank = make("Yakıt deposu", [.049, .382, .142]);
  const shell = mesh(tank, loft("x", [
    [-.154, saddle - .069, saddle + .018, .059],
    [-.081, saddle - .095, saddle + .063, w * .656],
    [.011, y - .245, y - .035, w * .823],
    [.134, y - .239, y - .002, w],
    [.23, y - .225, y - .009, w * .933],
    [.321, y - .189, y - .045, w * .627],
    [.36, y - .126, y - .077, .037],
  ], style === "classic" ? .597 : sports ? .653 : .827), f.paint);
  const cap = make("Depo kapağı ve kilidi", [.089, .485, -.077], 1);
  ring(cap, f.rotor, [.152, y - .003, 0], up, .028, .044, .009);
  rod(cap, f.darkAlloy, [.152, y - .012, 0], [.152, y + .004, 0], .028);
  bolt(cap, f, [.152, y + .005, 0], up, .008);
  for (const s of sides) {
    if (!sports && style !== "trail") {
      mesh(tank, sidePatch(shell, [[-.049, y - .173], [.055, y - .154],
        [.236, y - .123], [.281, y - .135], [.119, y - .165], [.041, y - .189]], .004, s), accent);
      tube(tank, f.chrome, [[-.066, y - .193], [.072, y - .186], [.229, y - .159], [.302, y - .15]]
        .map(([x,t]) => sidePoint(shell, x, t, .003, s)), .0025);
    }
    panelPrint(shell, f.brandPrint, [.137, y - .083, .44 * s], [0, 0, s], .125);
    if (!sports && style !== "trail") continue;
    const shroud = make("Radyatör yan grenajı", [.162, .171, s * .472]);
    const outer = (w + .009) * s;
    const tip = style === "trail" ? .44 : .388;
    const outline: Point[] = [
      [.057, y - .158, w * .877 * s], [.261, y - .102, outer], [tip, y - .142, outer],
      [.313, y - .236, w * .871 * s], [.233, .528, w * .782 * s],
      [.18, y - .237, w * .886 * s], [.008, y - .203, w * .861 * s],
    ];
    mesh(shroud, cover(outline, [.239, y - .198, outer * 1.09], [0, 0, s], .007), f.paint);
    mesh(shroud, cover([[.116, y - .164, outer * 1.071], [.345, y - .154, outer * 1.052],
      [.249, y - .206, outer * 1.108], [.203, y - .203, outer * 1.099]],
    [.248, y - .181, outer * 1.121], [0, 0, s], .002), accent);
    for (let i = 0; i < 3; i++) {
      rod(shroud, f.black, [.227, y - .231 - i * .016, outer],
        [.307 - .01 * i, y - .198 - i * .022, outer * 1.035], .0066, .002);
    }
    if (style === "sport" || style === "touring") {
      const panel = make("Yarım grenaj ve hava kanalı", [.315, .136, s * .53]);
      const k = s * .213, bottom = style === "touring" ? .619 : .296;
      mesh(panel, cover([[.205, .827, k], [.431, .994, k * .82], [.65, .924, k * .68],
        [.592, .787, k * .823], [.414, .715, k], [.214, bottom, k * .774],
        [style === "sport" ? -.007 : .128, bottom - .044, k * .895], [.186, .609, k]],
      [.364, .767, k * 1.064], [0, 0, s], .008), f.paint);
      mesh(panel, cover([[.285, .724, k * 1.094], [.5, .848, k * 1.04],
        [.457, .775, k * 1.068], [.312, .692, k * 1.066]], [.393, .78, k * 1.12], [0, 0, s], .002), f.black);
      tube(panel, accent, [[.259, .732, k * 1.074], [.411, .832, k * 1.08], [.543, .926, k * .93]], .006);
    }
  }
  if (sports) {
    const belly = make("Alt motor koruması", [.048, -.258, -.088]);
    mesh(belly, loft("x", [[-.194, .175, .218, .077], [-.047, .156, .211, .126],
      [.126, .157, .249, .144], [.232, .221, .317, .121], [.26, .309, .331, .09]], .563), f.paint);
    const radiator = make("Radyatör ve soğutma kanatları", [.29, -.09, -.12], 1, "engine");
    plate(radiator, f.satin, [.242, .56, 0], [.981, -.19, 0], roundedPlate(.215, .188, .012), .031);
    for (let i = 0; i < 16; i++) {
      const y = .481 + .01 * i, x = .265 + .002 * i;
      rod(radiator, f.darkAlloy, [x, y, -.103], [x, y, .103], .0026);
    }
  }
}

function cockpit(make: AssemblyFactory, f: Finishes, p: RoadSpec, neck: number) {
  const { style, lamp } = p;
  const y = neck + p.barRise;
  const bars = make("Gidon ve bağlantı kelepçesi", [.067, .33, .135], 1, "chassis");
  const narrow = style === "cub" || style === "moped";
  const classic = lamp === "round" || lamp === "square";
  const rake = style === "cruiser" ? .206 : .294;
  tube(bars, classic ? f.chrome : f.satin, [[rake, y, -.346], [.32, y, -.197],
    [.356, neck + .013, -.081], [.356, neck + .013, .081], [.32, y, .197], [rake, y, .346]], .012);
  const meters = make("Gösterge grubu", [.136, .35, -.164], 1, "electrical");
  for (const s of sides) {
    const z = s * .226;
    const grip = make("Elcik ve kumanda grubu", [.152, .291, s * .414], 1, "electrical");
    rod(grip, f.rubber, [.316, y, z], [rake, y, .351 * s], .018);
    rod(grip, f.satin, [.32, y, s * .192], [.316, y, z], .033);
    rod(grip, f.darkAlloy, [rake, y, .342 * s], [rake, y, .365 * s], .021, .016);
    for (let k = 0; k < 10; k++) {
      const t = k / 10;
      ring(grip, f.tread, [.316 * (1 - t) + rake * t, y, z + .124 * s * t],
        [rake - .316, 0, .125 * s], .016, .019, .005);
    }
    oval(grip, f.red, [.307, y + .025, s * .209], [.011, .006, .008]);
    const lever = make(s < 0 ? "Debriyaj maneti" : "Fren maneti", [.232, .16, s * .388], 2, "chassis");
    tube(lever, f.rotor, [[.321, y, s * .19], [.377, y - .004, s * .226],
      [.376, y - .015, s * .288], [rake + .055, y - .022, s * .354]], .005);
    oval(lever, f.rotor, [rake + .055, y - .022, s * .354], [.009, .009, .009]);
    const mirror = make("Dikiz aynası ve sapı", [.08, .4, .366 * s]);
    const x = style === "sport" ? .504 : .36;
    const h = y + (style === "sport" ? .132 : .194);
    tube(mirror, classic ? f.chrome : f.black, [[.345, y, s * .203], [.363, y + .065, s * .213],
      [x, h - .039, s * .285], [x, h, s * .337]], .0067);
    const round = lamp === "round";
    const radius = round ? .053 : .073;
    oval(mirror, f.satin, [x, h, s * .346], [.028, .05, radius]).rotation.x = -.24 * s;
    oval(mirror, f.mirror, [x - .018, h, s * .346], [.012, .043, radius * .86]).rotation.x = -.24 * s;
    if (classic && !narrow) {
      rod(meters, f.darkAlloy, [.355, neck, .048 * s], [.432, y + .018, .048 * s], .014);
      rod(meters, f.satin, [.467, y - .019, .049 * s], [.398, y + .047, .049 * s], .046, .051, 24);
      ring(meters, f.chrome, [.398, y + .047, .049 * s], [-.68, .733, 0], .043, .053, .007);
      rod(meters, f.white, [.401, y + .054, .049 * s], [.387, y + .039, .066 * s], .0025);
      tube(meters, f.black, [[.446, y, .058 * s], [.453, neck - .045, .066 * s],
        [.407, neck - .086, .075 * s]], .0057);
    }
    if (style === "trail") {
      const guard = make("El koruma siperi", [.244, .29, s * .378]);
      oval(guard, f.paint, [.389, y - .019, .297 * s], [.016, .049, .113]);
    }
  }
  if (!classic || narrow) {
    const axis: Point = [-.78, .63, 0];
    const dash = narrow ? y : Math.min(y, neck + .011);
    const meter = plate(meters, f.satin, [.422, dash, 0], axis, roundedPlate(.161, .073, .025), .046, .007);
    meter.rotation.set(0, -Math.PI / 2, -.68, "ZYX");
    const display = plate(meters, f.darkAlloy, [.38, dash + .034, 0], axis, roundedPlate(.132, .052, .011), .005, .002);
    display.rotation.copy(meter.rotation);
    rod(meters, f.black, [.385, neck + .015, 0], [.399, dash + .021, 0], .023);
  }
  const sport = style === "sport" || style === "touring";
  const lampX = sport ? .614 : .514, lampY = narrow ? y + .012 : neck - .051;
  const optic = make("Ön far ve reflektör", [.451, .21, .048], 1, "lighting");
  if (!classic || narrow) {
    const fairing = make("Far maskesi", [.33, .26, .14]);
    const width = narrow ? .208 : sport ? .178 : .131;
    mesh(fairing, loft("y", [[lampY - .103, .408, lampX + .026, width * .43],
      [lampY - .048, .349, lampX + .029, width * .811], [lampY + .022, .313, lampX, width],
      [lampY + .089, .351, lampX - .023, width * .828],
      [lampY + .107, .381, lampX - .039, width * .505]], .67), f.paint);
    if (!narrow) {
      const screen = make("Ön siperlik", [.274, .354, -.122]);
      const h = sport ? .283 : lamp === "visor" ? .208 : .151;
      mesh(screen, loft("y", [[lampY + .044, lampX - .044, lampX, .106],
        [lampY + .103, lampX - .081, lampX - .021, sport ? .16 : .123],
        [lampY + h, lampX - h * .67, lampX - h * .593, sport ? .119 : .083]], .759, .81), f.glossBlack);
      for (const s of sides) bolt(screen, f, [lampX - .039, lampY + .103, s * .097], [.94, .35, 0], .004);
    }
  }
  if (lamp === "round") {
    for (const s of sides) {
      rod(optic, f.darkAlloy, [.402, lampY - .031, .078 * s], [.472, lampY, .091 * s], .012);
      bolt(optic, f, [.477, lampY, .102 * s], [0, 0, s], .007);
    }
    oval(optic, f.satin, [.468, lampY, 0], [.083, .098, .098]);
    ring(optic, f.chrome, [lampX + .013, lampY, 0], front, .086, .1, .045, 48);
    oval(optic, f.opticChrome, [lampX + .031, lampY, 0], [.019, .089, .089]);
    oval(optic, f.whiteLed, [lampX + .05, lampY, 0], [.008, .018, .018]);
    for (let i = -5; i <= 5; i++) {
      const z = i * .013, chord = Math.sqrt(.0067 - z * z);
      tube(optic, f.white, [[lampX + .038, lampY - chord, z], [lampX + .053, lampY, z],
        [lampX + .038, lampY + chord, z]], .0019);
    }
    oval(optic, f.lens, [lampX + .032, lampY, 0], [.031, .091, .091]);
  } else if (lamp === "square") {
    plate(optic, f.satin, [lampX - .094, lampY, 0], front, roundedPlate(.2, .147, .019), .136, .005);
    plate(optic, f.chrome, [lampX + .04, lampY, 0], front, roundedPlate(.183, .129, .014), .009);
    for (let i = -5; i <= 5; i++) rod(optic, f.white, [lampX + .049, lampY - .052, i * .015],
      [lampX + .049, lampY + .052, i * .015], .003);
    plate(optic, f.lens, [lampX + .05, lampY, 0], front, roundedPlate(.178, .121, .017), .007, .003);
  } else {
    const split = lamp === "twin";
    const wide = narrow || sport ? .137 : .109;
    for (const s of sides) {
      const z = split ? s * .018 : 0;
      const outline: Point[] = [[lampX + .054, lampY - .084, z], [lampX + .038, lampY - .048, s * wide * .658],
        [lampX - .012, lampY + .044, s * wide], [lampX + .015, lampY + .032, z]];
      const center: Point = [lampX + .044, lampY - .015, s * wide * .501];
      mesh(optic, cover(outline, center, front, .009), f.rotor);
      mesh(optic, cover(outline, [lampX + .061, center[1], center[2]], front, .004), f.lens);
      tube(optic, f.whiteLed, outline.slice(0, 3), .006, 10);
      tube(optic, f.satin, outline.slice(2), .005, 10);
      for (let i = 0; i < 3; i++) {
        const t = i * .012;
        tube(optic, f.opticChrome, [[lampX + .024 + t, lampY + .021 - t * 2, z],
          [lampX + .04 + t * .47, lampY + .018 - t * 2, s * wide * .443],
          [lampX + .014 + t * .78, lampY + .027 - t * 2, s * wide * .785]], .0026);
      }
      if (split) {
        ring(optic, f.darkAlloy, [lampX + .039, lampY - .011, s * .060], front, .016, .024, .019);
        oval(optic, f.white, [lampX + .047, lampY - .011, s * .060], [.009, .017, .017]);
      }
    }
    if (!split) {
      const r = lamp === "projector" ? .033 : .022;
      ring(optic, lamp === "projector" ? f.black : f.chrome, [lampX + .043, lampY - .022, 0], front,
        r * .769, r, .02);
      oval(optic, f.opticChrome, [lampX + .05, lampY - .022, 0], [.009, r * .745, r * .745]);
      oval(optic, f.lens, [lampX + .051, lampY - .022, 0], [.014, r * .807, r * .807]);
    }
  }
  for (const s of sides) {
    const lamp = make("Ön sinyal", [.361, .17, s * .312], 1, "lighting");
    rod(lamp, f.satin, [.434, lampY - .017, s * .061], [.465, lampY - .034, s * .189], .009);
    oval(lamp, f.darkAlloy, [.47, lampY - .034, s * .194], [.034, .024, .038]);
    oval(lamp, f.amber, [.492, lampY - .034, s * .194], [.022, .021, .035]);
    oval(lamp, f.lens, [.496, lampY - .034, s * .194], [.022, .021, .035]);
  }
}

export function roadBody(make: AssemblyFactory, f: Finishes, p: RoadSpec, neck: number) {
  const accent = f.paint.clone();
  accent.color.setHex(p.accent);
  tail(make, f, p, accent);
  bodywork(make, f, p, accent);
  cockpit(make, f, p, neck);
  const guard = make("Ön çamurluk", [.348, -.057, .126]);
  const x = p.axle, y = 2 * p.front + (p.style === "trail" ? .101 : .026);
  const width = p.width * .42 + .02;
  mesh(guard, loft("x", [
    [x - .251, y - .176, y - .133, width * .635],
    [x - .216, y - .119, y - .07, width * .721],
    [x - .126, y - .079, y - .012, width * .964],
    [x, y - .039, y + .018, width], [x + .117, y - .057, y - .006, width * .961],
    [x + .211, y - .087, y - .064, width * .703], [x + .248, y - .108, y - .096, width * .44],
  ], .856), p.style === "classic" ? f.chrome : f.paint);
  for (const s of sides) {
    const mountX = x + (.356 - x) * (y - p.front) / (neck - p.front);
    const bottom: Point = [mountX + .038, y - .129, s * .083];
    rod(guard, f.darkAlloy, bottom, [mountX, y - .047, s * width * .74], .011);
    bolt(guard, f, bottom, [0, 0, s]);
  }
}

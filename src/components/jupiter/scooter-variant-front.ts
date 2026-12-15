import * as T from "three";
import { controls } from "./cockpit";
import { inSystem, type AssemblyFactory } from "./disassembly";
import { fixing, inscription, moulding } from "./exterior";
import { panelPrint } from "./livery";
import { ring, turned } from "./mechanical-shapes";
import type { ScooterProfile } from "./scooter-variant-profiles";
import {
  facePoint, loft, mesh, oval, rod, sidePoint, skinPatch, tube,
  type Finishes, type Point, type Section,
} from "./surfaces";

type Outline = [number, number][];

function roundLamp(assembly: AssemblyFactory, f: Finishes, x: number, y: number, z: number, r: number) {
  const housing = assembly("Far gövdesi", [.34,.32,z], 1);
  const axis: Point = [1,0,0], center: Point = [x,y,z];
  turned(housing, f.paint, center, axis, [[.09*r,-1.55*r], [.64*r,-1.34*r], [.976*r,-.81*r],
    [1.044*r,-.29*r], [r,-.06*r], [.915*r,-.064*r], [.8*r,-.8*r], [.09*r,-1.425*r]], 44);
  const bezel = assembly("Far çemberi", [.436,.32,z*2], 1);
  ring(bezel, f.chrome, center, axis, r*.876, r*1.03, .023, 48);
  ring(bezel, f.glossBlack, [x-.013,y,z], axis, r*.876, r*1.034, .003, 48);
  const optics = assembly("Far reflektörü ve ampul", [.523,.419,z*2], 2);
  turned(optics, f.opticChrome, center, axis, [[.09*r,-.66*r],[.56*r,-.44*r],[.901*r,-.086*r]], 44);
  rod(optics, f.whiteLed, [x-.056,y,z], [x,y,z], r*.158);
  const face = mesh(optics, new T.CircleGeometry(r*.89, 48), f.headOptics);
  face.rotation.y = Math.PI / 2;
  face.position.set(x+.003,y,z);
  ring(optics, f.whiteLed, [x+.006,y,z], axis, r*.786,r*.823,.004,48);
  rod(optics, f.chrome, [x+.007,y,z-r*.89], [x+.007,y,z+r*.89], .0021);
  const glass = assembly("Far camı", [.67,.49,z*2]);
  oval(glass, f.lens, [x+.006,y,z], [.012,r*.907,r*.907]);
}

// Every contour follows the underlying moulding. The socket, chromed trim,
// reflector and lens come off in separate passes as in the workshop view.
function flushLamp(assembly: AssemblyFactory, f: Finishes, base: T.Mesh, outline: Outline, side=0, blink=false) {
  const label = (side > 0 ? "Sağ " : side < 0 ? "Sol " : "") + (blink ? "ön sinyal" : "far");
  const offset = side * (blink ? .425 : .234);
  const trim = assembly(label + " çevre contası", [.37,.19,offset], 2);
  const reflector = assembly(label + " reflektörü", [.41,.28,offset], 1);
  const lens = assembly(label + " camı", [.52,.31,offset]);
  const edge: Outline = outline.map(([y,z])=>[y,z*(side || 1)]);
  const center = edge.reduce(([a,b],[y,z])=>[a+y/edge.length,b+z/edge.length],[0,0]);
  const inset: Outline = edge.map(([y,z]) => [y*.914 + center[0]*.086,z*.914 + center[1]*.086]);
  mesh(trim, skinPatch(base,edge,.004), f.glossBlack);
  // A front projection keeps the reflector texture upright across the curved
  // shell, including the narrow outer corners of the twin headlamps.
  const lamp = skinPatch(base,inset,.006,1,.005);
  lamp.computeBoundingBox();
  const { min, max } = lamp.boundingBox!;
  const pos = lamp.getAttribute("position"), uv = lamp.getAttribute("uv");
  for (let i=0; i<pos.count; i++) {
    uv.setXY(i, (pos.getZ(i)-min.z)/(max.z-min.z), (pos.getY(i)-min.y)/(max.y-min.y));
  }
  mesh(reflector, lamp, blink ? f.indicatorOptics : f.headOptics);
  tube(reflector, f.chrome, inset.map(([y,z])=>facePoint(base,y,z,.007)), .002, 6, true);
  if (blink) {
    oval(reflector, f.amber, facePoint(base,center[0],center[1],.012), [.009,.013,.012]);
  } else {
    tube(reflector, f.whiteLed, inset.slice(0,3).map(([y,z])=>facePoint(base,y,z,.011)), .003);
  }
  mesh(lens, skinPatch(base,edge,.01,1,.009), f.lens);
}

function apronLighting(assembly: AssemblyFactory, f: Finishes, p: ScooterProfile, base: T.Mesh) {
  const kind = p.lamp;
  if (kind === "shield") {
    flushLamp(assembly, f, base, [[.811,-.118],[.835,0],[.811,.118],[.762,.104],
      [.705,.037],[.705,-.037],[.762,-.104]]);
  } else if (kind === "projector" && !p.vintage) {
    flushLamp(assembly, f, base, [[.729,-.092],[.721,0],[.729,.092],[.611,.062],[.593,0],[.611,-.062]]);
  } else if (kind === "projector") {
    const x = facePoint(base,.801,0,.035)[0];
    roundLamp(assembly, f, x, .801, 0, .084);
  }
  for (const s of [-1,1]) {
    if (kind === "twin") {
      roundLamp(assembly, f, facePoint(base,.699,.081,.061)[0], .699, s*.081, .074);
    } else if (kind === "swept" || kind === "split") {
      const y = p.style === "touring" ? -.068 : p.style === "sport" ? -.024 : 0;
      const shape: Outline = kind === "split"
        ? [[.677,.027],[.692,.112],[.798,.193],[.824,.187],[.806,.116],[.747,.04]]
        : [[.657,.007],[.691,.098],[.786,.189],[.838,.173],[.785,.064],[.746,.013]];
      flushLamp(assembly, f, base, shape.map(([h,w])=>[h+y,w]), s);
    }
    if (p.style === "bubble" || p.style === "classic" && p.grille === "mesh") {
      const center = facePoint(base,p.style === "bubble" ? .656 : .718,.151*s,.014);
      const bezel = assembly("Sinyal yuvası", [.429,.198,.391*s], 2);
      const turn = assembly("Ön sinyal lambası", [.549,.21,.441*s], 1);
      oval(bezel, f.chrome, center, [.032,.049,.034]);
      const [x,y,z] = center;
      oval(turn, f.indicatorOptics, [x+.012,y,z+.006*s], [.026,.042,.028]);
      oval(turn, f.amber, [x+.034,y,z+.009*s], [.009,.016,.013]);
      oval(turn, f.lens, [x+.018,y,z+.008*s], [.029,.045,.03]);
    } else {
      const shape: Outline = p.vintage
        ? [[.588,.148],[.613,.174],[.728,.156],[.717,.136],[.619,.132]]
        : kind === "diamond" || kind === "square"
          ? [[.581,.052],[.6,.134],[.712,.182],[.7,.139],[.623,.067]]
          : [[.81,.123],[.85,.164],[.887,.144],[.863,.08],[.838,.07]];
      flushLamp(assembly, f, base, shape, s, true);
    }
  }
}

function frontMudguard(assembly: AssemblyFactory, f: Finishes, p: ScooterProfile) {
  const wing = assembly("Ön çamurluk", [.383,.104,-.29]);
  const r = .2334 * p.wheel + .042;
  const edge = p.style === "bubble" ? .119 : p.vintage ? .104 : .086;
  const span = p.style === "bubble" ? 1.17 : p.sport ? .79 : .983;
  const rows: Point[][] = [];
  for (let i = 0; i <= 11; i++) {
    const a = -1.252 + (span + 1.252) * i / 11;
    const width = edge * (1 - .33*Math.pow(i/11,10));
    rows.push([-1,-.97,-.777,-.47,0,.47,.777,.97,1].map(t=>{
      const drop = Math.pow(Math.abs(t), 3.1) * edge * (p.vintage ? .81 : .52);
      return [.6375+(r-drop)*Math.sin(a)/p.length,.2334+(r-drop)*Math.cos(a),width*t];
    }));
  }
  moulding(wing, rows,[0,1,0],p.style === "classic" && p.grille === "blade" ? f.paintDark : f.paint,f.satin);
  for (const s of [-1,1]) {
    if (p.vintage) tube(wing, f.chrome, rows.map(row=>row[s>0?8:0]), .002);
    const mount = assembly("Çamurluk bağlantı kulağı", [.36,.148,.276*s], 2);
    tube(mount, f.darkAlloy, [[.556,.403,.064*s],[.549,.412,.065*s],rows[4][s>0?8:0]], .005);
    fixing(assembly,f,"Çamurluk bağlantı vidası",rows[4][s>0?8:0],[0,0,s],[.47,.13,.359*s]);
  }
}

export function buildControls(assembly: AssemblyFactory, f: Finishes, p: ScooterProfile) {
  controls(inSystem(assembly,"chassis"),f,false);
  const lighting = inSystem(assembly,"lighting");
  const yoke = assembly("Gidon boğazı", [.156,.392,-.179]);
  mesh(yoke,loft("y",[[.897,.259,.319,.075],[.935,.221,.341,.086],[.973,.219,.336,.084],
    [1.012,.193,.349,.106]],.674),p.vintage ? f.paint : f.satin);
  const hood = assembly("Gidon grenajı", [.267,.439,.103]);
  const round = p.lamp === "round";
  const angular = p.lamp === "square" || p.lamp === "diamond";
  const limit = angular ? .414 : round ? .365 : .392;
  const shape: Section[] = [
    [.963,.215,limit-.064,.084], [.989,.187,limit-.017,.147],
    [1.031,.18,limit,.179], [1.077,.183,limit-.009,.17],
    [1.106,.211,limit-.033,.148], [1.123,.25,limit-.064,.087],
  ];
  const shell = mesh(hood,loft("y",shape,p.vintage ? .717 : .659,p.sport ? .48 : .19),f.paint);
  if (round) {
    roundLamp(lighting,f,.419,1.061,0,p.style==="bubble"?.099:.089);
  } else if (angular) {
    const mask: Outline = p.lamp === "diamond"
      ? [[1.08,-.112],[1.094,0],[1.08,.112],[1.018,.073],[.984,0],[1.018,-.073]]
      : [[.993,-.079],[.99,0],[.993,.079],[1.079,.083],[1.095,0],[1.079,-.083]];
    flushLamp(lighting,f,shell,mask);
  } else if (p.style !== "touring" && !p.vintage) {
    const strip = assembly("Gidon ön çıtası", [.312,.436,.103],1);
    mesh(strip,skinPatch(shell, [[1.063,-.149],[1.041,0],[1.063,.149],[1.025,.138],[1.003,0],[1.025,-.138]],.005),
      p.sport ? f.glossBlack : f.chrome);
  }
  if (p.visor) {
    const visor = assembly("Gösterge siperi", [.191,.512,-.041]);
    mesh(visor, loft("y",[[1.077,.288,.389,.087],[1.114,.245,.36,.139],
      [1.158,.219,.32,.11],[1.174,.223,.287,.045]],.706,.581),f.glossBlack);
  }
  for (const s of [-1,1]) {
    const side = s>0 ? "Sağ" : "Sol";
    const arm = assembly(side + " ayna kolu", [.087,.436,.378*s], 1);
    const height = p.vintage ? 1.204 : p.sport ? 1.235 : 1.209;
    const z = (p.vintage ? .299 : .281)*s;
    const coating = p.mirrors === "chrome" ? f.chrome : f.darkAlloy;
    tube(arm, coating, [[.257,1.039,.151*s],[.245,1.125,.166*s],[.228,1.158,.219*s],
      [.204,height-.022,z-.035*s],[.189,height,z]],.0058,12);
    rod(arm, f.black,[.257,1.071,.151*s],[.248,1.11,.161*s],.013,.009);
    const housing = assembly(side + " dikiz aynası", [-.112,.587,.479*s]);
    const glass = assembly(side + " ayna camı", [-.184,.639,.541*s]);
    const ry = p.vintage ? .055 : .043, rz = p.vintage ? .056 : .072;
    const back = oval(housing, p.mirrors === "paint" ? f.paint : coating, [.188,height,z],[.027,ry,rz]);
    const face = oval(glass, f.mirror, [.171,height,z-.003*s],[.015,ry*.872,rz*.881]);
    back.rotation.x = face.rotation.x = p.vintage ? 0 : -.29*s;
    back.rotation.y = face.rotation.y = -.29*s;
  }
}

function frontDetails(assembly: AssemblyFactory, f: Finishes, p: ScooterProfile, base: T.Mesh, brand: string) {
  const print = inscription(base,[1,.901,0],[-1,0,0],.111,.023,brand.toUpperCase());
  if (print) base.add(print);
  if (p.grille) {
    const grille = assembly("Ön panel dekoru", [.323,.237,.218]);
    const short = p.grille === "mesh" && p.lamp !== "round";
    const height = short ? .122 : p.grille === "blade" ? .315 : .256;
    const width = p.grille === "blade" ? .051 : p.grille === "shield" ? .099 : .062;
    const lip: Outline = [[.871,-width],[.882,0],[.871,width],[.839-height*.47,width*.89],
      [.882-height,width*.65],[.874-height,0],[.882-height,-width*.65],[.839-height*.47,-width*.89]];
    mesh(grille, skinPatch(base,lip,.018), f.paintDark);
    tube(grille, f.chrome, lip.map(([y,z])=>facePoint(base,y,z,.004)), .0029, 8, true);
    if (p.grille === "blade") {
      tube(grille, f.chrome, [.859,.796,.71,.631,.576].map(y=>facePoint(base,y,0,.021)), .005);
    } else {
      for (let i=0;i<4;i++) {
        const y = .849 - height * (.51 - i*.122);
        tube(grille, f.glossBlack, [-1,0,1].map(s=>facePoint(base,y+s*s*.009,width*.664*s,.019)), .0077);
        tube(grille, f.chrome, [-1,0,1].map(s=>facePoint(base,y+s*s*.009-.005,width*.664*s,.024)), .0019);
      }
    }
  }
  for (const s of [-1,1]) {
    panelPrint(base, f.brandWatermark, [1,.623,.114*s], [1,0,0], .077);
  }
  if (p.bumper) {
    const bumper = assembly("Ön grenaj koruma demiri", [.45,.042,.127]);
    const edge = facePoint(base,.571,0,.061)[0];
    for (const y of [.556,.595]) {
      tube(bumper, f.darkAlloy, [[.288,.249,-.18],[.394,.451,-.219],[edge-.139,y,-.218],
        [edge-.02,y,-.172],[edge,y,0],[edge-.02,y,.172],[edge-.139,y,.218],
        [.394,.451,.219],[.288,.249,.18]], .007);
    }
    for (const s of [-1,1]) rod(bumper,f.darkAlloy,[edge-.003,.551,s*.088],[edge-.003,.603,s*.088],.008);
  }
}

export function buildApron(assembly: AssemblyFactory, f: Finishes, p: ScooterProfile, brand: string) {
  frontMudguard(assembly,f,p);
  const tour = p.style === "touring";
  const depth = tour ? .744 : p.style === "sport" ? .677 : p.style === "tall" ? .659
    : p.style === "bubble" ? .546 : p.style === "classic" ? .531 : .638;
  const width = tour ? .258 : p.vintage ? .222 : p.sport ? .244 : .214;
  const lower = p.vintage ? .219 : .248;
  const stations: Section[] = [
    [.205,.29,.338,.135], [.263,.296,.361,.154], [.294,.27,.363,.158], [.324,lower,.376,.191],
    [.439,lower+.017,.411,.199], [.535,lower+.034,depth-.096,width*.924],
    [.582,lower+.033,depth-.016,width*.976], [.659,lower+.031,depth,width],
    [.766,lower+.013,depth-(p.vintage?.032:.048),width],
    [.874,.219,depth-(p.vintage?.081:.138),width*.927],
    [.92,.215,tour ? .541 : .422,width*.855], [.936,.23,tour ? .532 : .385,.139],
  ];
  const shell = assembly("Ön grenaj", [.234,.163,-.39]);
  const base = mesh(shell, loft("y", stations, p.vintage ? .574 : .761, p.sport ? .644 : .195), f.paint);
  const inner = assembly("İç bacak koruma paneli", [.044,.17,.266]);
  mesh(inner, loft("y", stations.map(([y,x,,w])=>[y,x-.029,x+.055,w*.953]),.523),p.vintage ? f.paintDark : f.satin);
  // Wrap around the forward edge of the floor, joining both side skirts
  // below the leg shield while leaving clearance for the front tyre.
  const chin = assembly("Alt ön grenaj kaplaması", [.247,-.106,.135]);
  const skirtPaint = p.vintage || tour ? f.paint : f.paintDark;
  const rim = [[.192,.351,.293,.181],[.211,.373,.289,.199],[.259,.386,.289,.208],
    [.299,.391,.288,.206],[.33,.387,.284,.204]].map(([y,x,back,w]) =>
    [-1,-.88,-.67,-.43,0,.43,.67,.88,1].map((t):Point=>
      [x+(back-x)*Math.pow(Math.abs(t),3.2), y, Math.sin(t*Math.PI*.5)*w]));
  moulding(chin,rim,[1,0,0],skirtPaint,f.black,.004);
  tube(chin,f.black,rim[4],.0024);
  for (const i of [0,8]) tube(chin,f.black,rim.map(row=>row[i]),.0018);
  for (const s of [-1,1]) {
    const trim = assembly((s>0 ? "Sağ" : "Sol") + " grenaj kenarı", [.217,.134,.411*s],1);
    const trimLine = stations.slice(2,-1).map(([y,x,,w]):Point=>[x+.016,y,w*.955*s]);
    tube(trim, p.vintage ? f.chrome : f.black, trimLine, .005);
    if (!p.vintage || p.contrast) {
      const slices = base.geometry.userData.crossSections as T.Vector3[][];
      const rows = slices.slice(9,-6).map(section => {
        const y = section[0].y, x = section[20].x, h = section[0].x;
        const flare = p.vintage ? .606 : p.style === "tall" ? .732 : .699;
        const taper = y > .59 ? Math.max(.24, 1-(y-.59)*1.95) : 1;
        const start = p.sport ? .068 : .138;
        return [0,.09,.32,.585,.864,1].map(u => {
          const dx = (h-x)*(start+u*(flare-start)*taper);
          return sidePoint(base, x+dx, y, .004 + .004*Math.sin(u*Math.PI), s);
        });
      });
      moulding(trim,rows,[0,0,s],f.paintDark,f.satin,.003);
    }
    fixing(assembly,f,"İç grenaj vidası",trimLine[3],[0,0,s],[.136,.142,.486*s]);
  }
  const ignition = assembly("Kontak anahtarı ve göbeği", [-.12,.226,.19],1,"electrical");
  rod(ignition,f.satin,[.183,.807,.102],[.241,.807,.102],.029);
  ring(ignition,f.chrome,[.181,.807,.102],[1,0,0],.014,.026,.009);
  rod(ignition,f.black,[.177,.798,.102],[.177,.816,.102],.003);
  frontDetails(assembly,f,p,base,brand);
  apronLighting(inSystem(assembly,"lighting"),f,p,base);
  if (tour) {
    const tunnel = assembly("Orta konsol", [.128,.314,.214]);
    mesh(tunnel,loft("x",[[-.071,.299,.541,.097],[.043,.284,.461,.091],[.139,.267,.421,.077],
      [.211,.27,.504,.084],[.28,.33,.61,.127]],.655),f.satin);
    const screen = assembly("Ön rüzgârlık", [.332,.546,.114]);
    const curved = [[.654,.783,.127],[.616,.859,.178],[.547,.965,.174],[.478,1.11,.159],
      [.402,1.221,.122],[.377,1.247,.08]].map(([x,y,w])=>[-1,-.76,-.47,0,.47,.76,1].map((t):Point=>[x-.086*t*t,y-.046*t*t,w*t]));
    const tint = f.lens.clone(); tint.color.setHex(0x161d25); tint.opacity = .76;
    moulding(screen,curved,[1,1,0],tint,tint);
    for (const s of [-1,1]) tube(screen, f.black, curved.map(row=>row[s>0?6:0]), .0031);
  }
}

import { inSystem, type AssemblyFactory } from "./disassembly";
import { fixing, inscription, moulding } from "./exterior";
import { panelPrint } from "./livery";
import type { ScooterProfile } from "./scooter-variant-profiles";
import {
  loft, material, mesh, oval, rod, sidePoint, storageWell, tube,
  type Finishes, type Point, type Section,
} from "./surfaces";

function saddle(assembly: AssemblyFactory, f: Finishes, p: ScooterProfile) {
  const step = p.sport ? .062 : p.vintage ? -.008 : .024;
  const front = p.style === "touring" ? .103 : p.vintage ? -.01 : .035;
  const stations: Section[] = [
    [-.852, .793, .81 + step, .038], [-.796, .747, .848 + step, .142],
    [-.659, .717, .845 + step, .196], [-.506, .683, .834 + step, .212],
    [-.41, .653, .811 + step * .36, .212], [-.289, .623, .797, .201],
    [-.162, .611, .789, .185], [front - .073, .609, .795, .168],
    [front - .018, .613, .783, .129], [front, .632, .739, .046],
  ];
  f.leather.userData.receiveStudioShadow = false;
  const seat = assembly("Dikişli sele döşemesi", [-.14, .74, .11]);
  const cushion = mesh(seat, loft("x", stations, p.vintage ? .66 : .56), f.leather);
  for (const s of [-1, 1]) {
    const piping: Point[] = [];
    for (let i=0;i<stations.length-1;i++) {
      const [x,b,t] = stations[i], [next,bNext,tNext] = stations[i+1];
      for (let j=0;j<8;j++) {
        const l = j/8, bottom = b + l*(bNext-b), top = t + l*(tNext-t);
        piping.push(sidePoint(cushion, x+(next-x)*l, bottom + (top-bottom)*(p.vintage ? .78 : .21), .0013,s));
      }
    }
    tube(seat, p.vintage ? f.white : f.seam, piping, .0018);
    for (const x of [-.476, front - .064]) {
      const split = x < -.39;
      const y = split ? .798 + step * .72 : .768;
      const path = [0, .18, .38, .64, .89].map(t =>
        sidePoint(cushion, x + .042 * t, y - t * (split ? .135 + step * .7 : .142), .002, s));
      tube(seat, f.seam, path, .0019);
    }
  }
  const foam = assembly("Sele süngeri", [-.068, .62, .041], 1);
  mesh(foam, loft("x", stations.slice(1, -1).map(([x,b,t,w]) => [x, b + .013, t - .018, w * .78]), .67), material(0xb9a283, 0, .93));
  const pan = assembly("Sele tabanı", [-.11, .46, .23], 1);
  mesh(pan, loft("x", stations.map(([x,b,,w]) => [x, b - .016, b + .012, w * .91]), .5), f.black);
  const well = assembly("Sele altı bagaj haznesi", [-.21, .32, -.12], 1);
  mesh(well, storageWell([[-.819,.719,.765,.039], [-.747,.542,.754,.141], [-.584,.499,.704,.179],
    [-.419,.436,.665,.177], [-.278,.392,.619,.158], [-.135,.335,.608,.139], [-.064,.358,.605,.128],
    [front - .025,.555,.612,.069]]), f.satin);
  for (const s of [-1,1]) {
    const hinge = assembly("Sele mafsalı", [.04,.37,.28*s], 2);
    rod(hinge, f.darkAlloy, [front-.041,.598,.054*s], [front-.039,.634,.054*s], .007);
    rod(hinge, f.chrome, [front-.041,.605,.04*s], [front-.041,.605,.069*s], .008);
    fixing(assembly, f, "Sele mafsal cıvatası", [front-.039,.634,.054*s], [0,1,0], [.052,.48,.29*s]);
  }
}

function rack(assembly: AssemblyFactory, f: Finishes, p: ScooterProfile) {
  const high = p.sport ? .052 : 0;
  const frame = assembly("Yolcu tutamağı", [-.39, .32, .06]);
  const metal = p.vintage ? f.chrome : f.darkAlloy;
  const y = .822 + high;
  tube(frame, metal, [[-.582,.708,.198],[-.771,.764,.184],[-.868,y,.116],[-.892,y,0],
    [-.868,y,-.116],[-.771,.764,-.184],[-.582,.708,-.198]], p.vintage ? .009 : .014);
  if (!p.rack) return;
  const base = assembly("Arka taşıyıcı tabla", [-.46, .38, .2]);
  for (const s of [-1, 1]) {
    tube(base, metal, [[-.784,.749,.152*s],[-.89,y,.134*s],[-1.02,y,.116*s],[-1.039,y,0]], .008);
    tube(base, metal, [[-.845,.657,.106*s],[-.91,.72,.131*s],[-.99,y,.12*s]], .0055);
  }
  for (let i=0;i<4;i++) rod(base, metal, [-.91-i*.031,y,-.126],[-.91-i*.031,y,.126],.004);
  if (p.rack === "rest") {
    const rest = assembly("Yolcu sırt desteği", [-.37,.53,.23]);
    tube(rest, f.chrome, [[-.915,y,.092],[-.89,.983,.087],[-.89,.983,-.087],[-.915,y,-.092]],.009);
    oval(rest, f.leather, [-.858,.942,0], [.05,.122,.142]);
  } else if (p.rack === "box") {
    const box = assembly("Arka çanta", [-.44,.51,.11]);
    const lid = assembly("Arka çanta kapağı", [-.52,.62,-.11]);
    mesh(box, loft("y", [[y,-1.061,-.862,.123],[y+.033,-1.117,-.835,.155],
      [y+.137,-1.142,-.812,.199],[y+.154,-1.142,-.807,.199]], .57), f.paintDark);
    mesh(lid, loft("y", [[y+.157,-1.143,-.808,.196],[y+.21,-1.141,-.812,.197],
      [y+.25,-1.119,-.847,.167],[y+.263,-1.074,-.892,.087]], .58), f.paint);
    oval(box, f.red, [-1.137,y+.126,0], [.013,.018,.14]);
    oval(box, f.leather, [-.811,y+.116,0], [.027,.071,.13]);
  }
}

export function buildRear(assembly: AssemblyFactory, f: Finishes, p: ScooterProfile, name: string) {
  saddle(inSystem(assembly, "saddle"), f, p);
  const lighting = inSystem(assembly, "lighting");
  const low = p.vintage ? .386 : p.style === "touring" ? .449 : p.sport ? .507 : .457;
  const crown = p.style === "bubble" ? .258 : p.vintage ? .237 : .224;
  const drop = p.style === "touring" ? .079 : 0;
  const liner = assembly("Sele altı iç panel", [-.04,.165,.356]);
  mesh(liner, loft("x", [[-.823,.59,.752,.097],[-.607,.493,.687,.166],[-.416,.381,.643,.163],
    [-.256,.303,.61,.175],[-.095,.311,.622,.157],[-.026+drop,.314,.618,.131],
    [.001+drop,.372,.597,.067]], .58), f.satin);
  const flange = assembly("Kuyruk üst grenajı", [-.31,.22,.164]);
  mesh(flange, loft("x", [[-.924,.658,.68,.048],[-.885,.635,.728,.149],[-.79,.575,.767,.178],
    [-.673,.631,.724,.194],[-.504,.62,.693,.186]], .78), f.paint);
  const stop = lighting("Arka stop lambası", [-.47,.169,-.15]);
  mesh(stop, loft("x", [[-.948,.624,.657,.074],[-.932,.591,.685,.127],[-.889,.576,.676,.161],
    [-.839,.605,.656,.183]], .57), f.red);
  for (let i=0;i<3;i++) tube(stop, f.red, [[-.921,.607+.017*i,-.122],[-.948,.62+.017*i,0],[-.921,.607+.017*i,.122]],.004);
  for (const s of [-1,1]) {
    const side = s > 0 ? "Sağ" : "Sol";
    const turn = lighting(side + " arka sinyal", [-.42,.245,.32*s]);
    oval(turn, f.opticChrome, [-.892,.629,.152*s],[.055,.028,.029]);
    oval(turn, f.amber, [-.901,.627,.168*s],[.036,.019,.017]);
    oval(turn, f.lens, [-.892,.629,.152*s],[.06,.031,.036]);
    const panel = assembly(side + " arka yan grenaj", [-.23,.26,.557*s]);
    const section: Section[] = [
      [-.89, .564, .657, .141], [-.826, low+.054, .716, .185],
      [-.698, low+.031, .736, crown-.011], [-.565, low, .71, crown],
      [-.417, low-.036, .676, crown-.001], [-.278, .353, .626, .218],
      [-.183+drop, .32, p.vintage ? .505 : .448, .197], [-.119+drop,.319,.341,.169],
    ];
    const profile = p.vintage
      ? [[0,-.063],[.08,-.022],[.31,-.004],[.59,0],[.87,-.015],[1,-.048]]
      : [[0,-.044],[.134,-.007],[.46,-.012],[.661,0],[.93,-.013],[1,-.038]];
    const rows = section.map(([x,b,t,w]) => profile.map(([u,d]): Point => [x, b+(t-b)*u, s*(w+d)]));
    const shell = moulding(panel, rows, [0,0,s], f.paint, f.satin);
    const badge = inscription(shell, [-.567, p.sport ? .606 : .588, .334*s], [0,0,-s], .208, .039, name);
    if (badge) panel.add(badge);
    panelPrint(shell, f.brandWatermark, [-.38, .52, .344*s], [0,0,s], .099);
    const accent = assembly(side + " yan panel çıtası", [-.198,.16,.621*s], 1);
    const path = rows.slice(1,-1).map(row => row[1]);
    tube(accent, p.vintage ? f.chrome : f.paintDark, path, p.vintage ? .005 : .009);
    if (p.stripe) {
      const ribbon = material(p.stripe, .42, .28);
      moulding(accent, path.map(([x,y,z],i) => [[x,y+.003,z+.002*s],
        [x,y+.008+.022*Math.sin(i*Math.PI/5),z+.002*s]]), [0,0,s], ribbon, f.satin, .001);
    }
    fixing(assembly,f,side + " yan grenaj vidası",rows[5][3],[0,0,s],[-.18,.04,.69*s]);
  }
  rack(assembly, f, p);
}

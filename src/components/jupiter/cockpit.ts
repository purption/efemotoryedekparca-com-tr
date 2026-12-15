import * as T from "three";
import { panelPrint } from "./livery";
import { inSystem } from "./disassembly";
import { cover, loft, mesh, oval, rod, tube, type Finishes, type Point } from "./surfaces";
import type { AssemblyFactory as Assembly } from "./exterior";
type LensPoint = [number, number];

// The lamp tapers towards its lower edge. The back of the headlamp is recessed
// into an open nose moulding, so the optics can be withdrawn from the nacelle.
const lightOutline: LensPoint[] = [
  [-.85, .97], [-.47, 1], [0, 1.015], [.47, 1], [.85, .97], [.98, .87],
  [.96, .62], [.87, .31], [.71, .085], [.45, .012], [0, 0], [-.45, .012],
  [-.71, .085], [-.87, .31], [-.96, .62], [-.98, .87],
];
const outline = new T.CatmullRomCurve3(lightOutline.map(([u, v]) => new T.Vector3(u, v, 0)), true, "catmullrom", .22)
  .getPoints(64).slice(0, -1).map(p => [p.x, p.y] as LensPoint);

function face(u: number, height: number, depth = 0): Point {
  const z = u * .129;
  return [.443 - .059 * height - .045 * u * u + depth, .997 + .129 * height, z];
}

function contours(rows: Point[][], reverse = false) {
  const n = rows[0].length;
  const positions = rows.flat(2);
  const indices: number[] = [];
  for (let i = 0; i < rows.length - 1; i++) {
    for (let j = 0; j < n; j++) {
      const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n;
      if (reverse) indices.push(a, b, c, b, d, c);
      else indices.push(a, c, b, b, c, d);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function lensRing(scale: number, depth: number): Point[] {
  return outline.map(([u, h]) => face(u * scale, .51 + (h - .51) * scale, depth));
}

function buildHead(assembly: Assembly, f: Finishes) {
  const nose = assembly("Gidon ön muhafazası", [.24, .39, -.13], 0);
  function fairingRing(spread: number, back: number, topLift: number, bottomDrop: number): Point[] {
    return outline.map(([u, h]) => {
      const [x, y, z] = face(u, h);
      const wing = Math.sin(Math.PI * T.MathUtils.clamp(h, 0, 1));
      return [x - back - .026 * Math.abs(u) * spread, y + h * topLift - (1 - h) * bottomDrop,
        z + u * spread * (.045 + .028 * wing)];
    });
  }
  const skin=mesh(nose, contours([lensRing(1.014, -.004), lensRing(1.035, -.001),
    fairingRing(.32, .006, .003, .008), fairingRing(.93, .038, .014, .024),
    fairingRing(1.03, .083, .017, .035), fairingRing(.94, .116, .009, .03),
    fairingRing(.88, .123, .004, .026)]), f.paint);
  for(const s of [-1,1]) panelPrint(skin,f.brandWatermark,[.335,1.059,.34*s],[0,0,s],.073);

  const cowling = assembly("Gidon arka muhafazası", [-.16, .37, .06], 0);
  mesh(cowling, contours([fairingRing(.88, .124, .004, .026),
    fairingRing(.89, .13, .004, .026), fairingRing(.76, .159, -.009, .016),
    fairingRing(.53, .176, -.023, -.002), fairingRing(.22, .184, -.04, -.035)]), f.satin);
  const crown: Point[] = [[.198,1.088,-.103],[.22,1.128,-.119],[.266,1.158,-.09],
    [.305,1.167,-.036],[.318,1.167,0],[.305,1.167,.036],[.266,1.158,.09],
    [.22,1.128,.119],[.198,1.088,.103],[.233,1.095,.073],[.257,1.101,0],[.233,1.095,-.073]];
  const visor = assembly("Gösterge üst siperi", [.028,.57,-.14], 0);
  mesh(visor, cover(crown,[.258,1.13,0],[0,1,0],.014), f.glossBlack);
  const bridge = assembly("Gidon boğaz kaplaması", [.095,.15,-.21], 0);
  mesh(bridge, loft("y", [[.906,.251,.331,.079],[.928,.231,.345,.094],
    [.95,.216,.362,.104],[.975,.214,.365,.112],[.995,.226,.345,.091]], .69), f.paint);

  const light = inSystem(assembly, "lighting");
  const housing = light("Far arka kasası", [.36,.46,-.13], 1);
  mesh(housing, contours([lensRing(.06,-.065),lensRing(.64,-.059),lensRing(.94,-.032),
    lensRing(1.009,-.011),lensRing(1.008,-.004),lensRing(.961,-.005)]), f.black);
  const bezel = light("Far krom çerçevesi", [.49,.53,.058], 1);
  mesh(bezel, contours([lensRing(1.011,-.003),lensRing(1.012,.001),lensRing(.99,.0035),
    lensRing(.956,.0035),lensRing(.947,-.004)]), f.chrome);
  const seal = light("Far çevre contası", [.57,.61,.092], 3);
  tube(seal,f.black,lensRing(.992,-.0015),.0028,8,true);
  const reflector = light("Far reflektörü", [.46,.41,-.053], 1);
  mesh(reflector, contours([lensRing(.015,-.037),lensRing(.53,-.035),lensRing(.84,-.023),
    lensRing(.963,-.0055)]), f.opticChrome);
  // The two optical chambers are arrays of individual, pressed reflector facets.
  // Alternating slopes redirect the softbox reflections even with the lamp off.
  for (const [bottom, top, cols, bands] of [[.12,.53,10,4],[.57,.93,14,4]]) {
    const positions: number[] = [], uvs: number[] = [];
    for (let j = 0; j < bands; j++) for (let i = 0; i < cols; i++) {
      const h0 = bottom + (top-bottom)*j/bands, h1 = h0 + (top-bottom)/bands;
      const u0 = -1 + 2*i/cols, u1 = -1 + 2*(i+1)/cols;
      const profile = (u: number, h: number, lip: number) => {
        const center = h < .54 ? .32 : .75;
        const breadth = h < .54 ? .60 + .48*h : .91;
        return face(u * breadth, h, -.034 + .023 * u*u + .1 * Math.abs(h-center) + lip);
      };
      const a=profile(u0,h0,0), b=profile(u1,h0,0), c=profile(u1,h1,.002), d=profile(u0,h1,.002);
      const mid=profile((u0+u1)*.5,(h0+h1)*.5,-.0006);
      positions.push(...a,...mid,...b,...b,...mid,...c,...c,...mid,...d,...d,...mid,...a);
      // Preserve the photographed cuts across facet boundaries; the chamber bevels
      // and outer glass still catch live highlights as the visitor rotates the fork.
      const left = .5 + u0 * .5, right = .5 + u1 * .5;
      const upperUV = T.MathUtils.mapLinear(h1,.12,.93,0,1), lowerUV = T.MathUtils.mapLinear(h0,.12,.93,0,1);
      const av = [left,lowerUV], bv = [right,lowerUV], cv = [right,upperUV], dv = [left,upperUV];
      const mv = [(left+right)/2,(lowerUV+upperUV)/2];
      uvs.push(...av,...mv,...bv,...bv,...mv,...cv,...cv,...mv,...dv,...dv,...mv,...av);
    }
    const facets = new T.BufferGeometry();
    facets.setAttribute("position", new T.Float32BufferAttribute(positions,3));
    facets.setAttribute("uv", new T.Float32BufferAttribute(uvs,2));
    facets.computeVertexNormals();
    mesh(reflector,facets,f.headOptics);
  }
  tube(reflector,f.chrome,[face(-.86,.537,-.003),face(-.48,.528,-.006),face(0,.522,-.006),
    face(.48,.528,-.006),face(.86,.537,-.003)],.0024,8);
  const emitter=light("Far LED kartı ve soğutucusu",[.33,.29,.15],2);
  for (const h of [.34,.76]) {
    const [x,y,z]=face(0,h,-.031);
    oval(emitter,f.alloy,[x,y,z],[.006,.009,.018]);
    oval(emitter,f.whiteLed,[x+.005,y,z],[.002,.004,.008]);
  }
  for(let i=-3;i<=3;i++)rod(emitter,f.darkAlloy,[.349,1.042,i*.009],[.35,1.093,i*.009],.0035);
  const glass=light("Far şeffaf camı",[.65,.58,.145],0);
  mesh(glass,contours([lensRing(.986,.0005),lensRing(.987,.004),lensRing(.965,.006),
    lensRing(.75,.009),lensRing(.46,.0115),lensRing(.006,.013)]),f.lens);
  for (const side of [-1,1]) {
    const fix=light(side>0?"Far sağ ayar vidası":"Far sol ayar vidası",[.52,.28,side*.21],3);
    const a=face(side*.84,.42,-.04);
    rod(fix,f.darkAlloy,a,[a[0]+.021,a[1],a[2]],.0029,.0029,9);
    rod(fix,f.alloy,a,[a[0]-.004,a[1],a[2]],.005,.005,6);
  }
}

function instrumentTexture() {
  if (typeof document === "undefined") return;
  const canvas=document.createElement("canvas");
  canvas.width=512; canvas.height=256;
  const ctx=canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle="#171c1e";
  ctx.fillRect(0,0,512,256);
  const cx=197,cy=183,r=144;
  ctx.textAlign="center";ctx.textBaseline="middle";
  for (let i=0;i<=60;i++) {
    const a=(197+i*2.53)*Math.PI/180;
    const major=i%10===0, length=major?18:i%5===0?13:6;
    ctx.strokeStyle=i>50?"#d78169":"#c9cecc";
    ctx.lineWidth=major?3.4:1.4;
    ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);
    ctx.lineTo(cx+Math.cos(a)*(r-length),cy+Math.sin(a)*(r-length));ctx.stroke();
    if(major){ctx.font="bold 18px Arial";ctx.fillStyle="#e1e2da";ctx.fillText(String(i*2),cx+Math.cos(a)*(r-34),cy+Math.sin(a)*(r-34));}
  }
  ctx.fillStyle="#ced5d7";ctx.font="13px Arial";ctx.fillText("km/h",190,117);
  ctx.fillStyle="#b3bab1";ctx.fillRect(314,93,135,67);
  ctx.fillStyle="#394546";ctx.font="26px monospace";ctx.fillText("00125",381,124);
  ctx.strokeStyle="#dc5c47";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(59,141);ctx.stroke();
  ctx.fillStyle="#33383a";ctx.beginPath();ctx.arc(cx,cy,12,0,2*Math.PI);ctx.fill();
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

export function controls(assembly: Assembly, f: Finishes, withMirrors = true) {
  const electronics = inSystem(assembly, "electrical");
  const brake = inSystem(assembly, "runningGear");
  const mirrors = inSystem(assembly, "body");
  const instrument=electronics("Gösterge kasası ve baskılı kadran",[-.14,.54,.06],1);
  const panel=new T.Object3D();
  panel.position.set(.202,1.095,0);
  // Dial faces the seated rider, towards -X and up; local X runs across the scooter.
  panel.rotation.order="YXZ";panel.rotation.y=-Math.PI/2;panel.rotation.x=-.69;
  instrument.add(panel);
  const shape=new T.Shape();
  shape.moveTo(-.094,-.034);shape.quadraticCurveTo(-.126,-.026,-.124,.012);
  shape.quadraticCurveTo(-.12,.053,-.046,.056);shape.quadraticCurveTo(.111,.061,.124,.019);
  shape.quadraticCurveTo(.133,-.019,.096,-.034);shape.quadraticCurveTo(.003,-.059,-.094,-.034);
  const casing=mesh(panel,new T.ExtrudeGeometry(shape,{depth:.008,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:2,steps:1}),f.black);
  casing.position.z=-.009;
  const dialGeometry=new T.ShapeGeometry(shape);
  const uv=dialGeometry.getAttribute("uv"), pos=dialGeometry.getAttribute("position");
  for(let i=0;i<uv.count;i++) uv.setXY(i,pos.getX(i)/.254+.5,pos.getY(i)/.113+.49);
  const dial=mesh(panel,dialGeometry,new T.MeshStandardMaterial({map:instrumentTexture() ?? null,color:0xfcfcfc,roughness:.59,metalness:.06,side:T.DoubleSide}));
  dial.scale.set(.955,.9,1);dial.position.z=.003;
  const window=electronics("Gösterge koruma camı",[-.24,.62,.08],0);
  const glass=mesh(window,new T.ShapeGeometry(shape),f.lens);
  glass.quaternion.copy(panel.quaternion);glass.position.copy(panel.position);
  glass.translateZ(.007);

  const handlebar=assembly("Çelik gidon borusu",[.02,.27,-.15],1);
  tube(handlebar,f.darkAlloy,[[.158,.986,-.33],[.202,1.003,-.19],[.25,1.008,-.119],
    [.272,1.01,0],[.25,1.008,.119],[.202,1.003,.19],[.158,.986,.33]],.011,14);
  for(const side of [-1,1]) {
    const sideName=side>0?"Sağ":"Sol";
    const zd=(a:number)=>a*side;
    const grip=assembly(sideName+" elcik",[-.06,.32,zd(.46)],1);
    const axis=(t:number):Point=>[.208-.049*t,1.006-.017*t,zd(.218+.122*t)];
    rod(grip,f.rubber,axis(0),axis(.99),.020,.0168,28);
    rod(grip,f.black,axis(-.018),axis(.03),.023,.021,24);
    for(let i=0;i<17;i++)rod(grip,f.tread,axis(.075+i*.051),axis(.087+i*.051),.0195-i*.00016,.01945-i*.00016,22);
    const end=assembly(sideName+" gidon uç tapası",[-.09,.32,zd(.57)],3);
    rod(end,f.glossBlack,axis(1),axis(1.074),.018,.016,20);
    const pod=electronics(sideName+" kumanda gövdesi",[-.11,.22,zd(.32)],1);
    rod(pod,f.black,axis(-.39),axis(-.01),.033,.029,28);
    rod(pod,f.satin,axis(-.37),axis(-.33),.0338,.0338,26);
    const button=electronics(sideName+" kumanda anahtarı",[-.19,.27,zd(.34)],3);
    oval(button,side>0?f.red:f.glossBlack,[.206,1.021,zd(.197)],[.010,.005,.011]);
    const lever=brake(sideName+" fren kolu",[.058,.22,zd(.48)],1);
    tube(lever,f.glossBlack,[[.23,1.001,zd(.186)],[.249,.995,zd(.219)],[.245,.988,zd(.247)],
      [.227,.978,zd(.28)],[.205,.973,zd(.317)],[.194,.975,zd(.345)]],.0054,12);
    oval(lever,f.glossBlack,[.194,.975,zd(.345)],[.008,.0075,.008]);
    const pin=brake(sideName+" fren kolu pivot cıvatası",[.067,.31,zd(.4)],3);
    rod(pin,f.alloy,[.23,.992,zd(.189)],[.23,1.01,zd(.189)],.0038,.0038,10);
    rod(pin,f.darkAlloy,[.23,1.009,zd(.189)],[.23,1.013,zd(.189)],.006,.006,6);
    const cable=electronics(sideName+" gidon kumanda kablosu",[-.09,.106,zd(.27)],2);
    tube(cable,f.black,[[.217,.991,zd(.2)],[.213,.971,zd(.196)],[.247,.95,zd(.106)],[.281,.916,zd(.044)],[.272,.854,zd(.037)]],.0033,8);
    if (!withMirrors) continue;
    const mirrorArm=mirrors(sideName+" ayna sapı",[.04,.49,zd(.4)],1);
    const arm:Point[]=[[.257,1.075,zd(.151)],[.252,1.127,zd(.159)],
      [.244,1.152,zd(.174)],[.218,1.174,zd(.231)],[.197,1.20,zd(.273)]];
    tube(mirrorArm,f.darkAlloy,arm,.0057,14);
    const boot=mirrors(sideName+" ayna körüğü",[-.01,.54,zd(.295)],3);
    rod(boot,f.black,arm[0],[.253,1.111,zd(.156)],.013,.0095,20);
    rod(boot,f.black,[.257,1.071,zd(.151)],arm[0],.017,.014,20);
    const mirror=mirrors(sideName+" ayna muhafazası",[-.075,.65,zd(.46)],0);
    const raw:Point[]=[[.173,1.186,.253],[.176,1.201,.227],[.182,1.224,.22],
      [.185,1.251,.232],[.179,1.267,.264],[.164,1.269,.307],[.147,1.252,.34],
      [.141,1.225,.35],[.142,1.201,.343],[.153,1.188,.311]];
    mesh(mirror,cover(raw.map(([x,y,z])=>[x,y,zd(z)]),[.162,1.227,zd(.283)],[1,.07,zd(.21)],.026),f.satin);
    const reflector=mirrors(sideName+" dikiz ayna camı",[-.19,.68,zd(.53)],0);
    const mirrorFace:Point[]=raw.map(([x,y,z])=>[x-.006,1.227+(y-1.227)*.88,zd(.283+(z-.283)*.907)]);
    mesh(reflector,cover(mirrorFace,[.156,1.227,zd(.283)],[-1,.07,zd(-.21)],.004),f.mirror);
  }
}

export function buildCockpit(assembly: Assembly, finishes: Finishes) {
  buildHead(assembly,finishes);
  controls(inSystem(assembly, "chassis"),finishes);
}


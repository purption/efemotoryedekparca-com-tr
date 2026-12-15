import * as T from "three";
import { material, mesh, rod, type Finishes, type Point } from "./surfaces";
import { coil, opening, plate, ring, transverse, turned, type MakeAssembly } from "./mechanical-shapes";
import { crankCenter } from "./engine";
import { buildTransmissionCover } from "./transmission-cover";

const primary = new T.Vector2(crankCenter[0], crankCenter[1]);
const clutch = new T.Vector2(-.552, .256);
const wheelAxis = new T.Vector2(-.6375, .2334);
const gearPivot = new T.Vector2(-.596, .278);
const at = (c: T.Vector2, z: number): Point => [c.x, c.y, z];
const TAU = Math.PI * 2;

// The V belt follows the two tangent lines and the wrap on both sheaves.
function beltPath() {
  const radiusA=.048, radiusB=.058;
  const axis=clutch.clone().sub(primary), span=axis.length();
  axis.normalize();
  const normal=new T.Vector2(-axis.y,axis.x);
  const tangency=Math.acos((radiusA-radiusB)/span);
  const path=new T.CurvePath<T.Vector2>();
  const rotation=Math.atan2(axis.y,axis.x);
  function point(c:T.Vector2,r:number,a:number) {
    return c.clone().addScaledVector(axis,r*Math.cos(a)).addScaledVector(normal,r*Math.sin(a));
  }
  path.add(new T.EllipseCurve(primary.x,primary.y,radiusA,radiusA,tangency,TAU-tangency,false,rotation));
  path.add(new T.LineCurve(point(primary,radiusA,-tangency),point(clutch,radiusB,-tangency)));
  path.add(new T.EllipseCurve(clutch.x,clutch.y,radiusB,radiusB,-tangency,tangency,false,rotation));
  path.add(new T.LineCurve(point(clutch,radiusB,tangency),point(primary,radiusA,tangency)));
  return path;
}

function driveBelt(group:T.Group, f:Finishes) {
  const path=beltPath(), vertices:number[]=[], indices:number[]=[];
  const stations=256;
  for(let i=0;i<stations;i++){
    const t=i/stations, p=path.getPoint(t), tangent=path.getTangent(t);
    const normal=new T.Vector2(tangent.y,-tangent.x);
    const root=i%4===0 ? -.0019 : -.0045;
    for(const [offset,z] of [[.0031,-.107],[.0031,-.090],[root,-.092],[root,-.105]]){
      vertices.push(p.x+normal.x*offset,p.y+normal.y*offset,z);
    }
    for(let j=0;j<4;j++){
      const a=i*4+j,b=i*4+(j+1)%4,c=((i+1)%stations)*4+j,d=((i+1)%stations)*4+(j+1)%4;
      indices.push(a,b,c,b,d,c);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();mesh(group,geometry,f.tread);
}

function caseOutline() {
  const outline=new T.Shape();
  outline.moveTo(-.072,.018);outline.bezierCurveTo(-.087,-.028,-.075,-.063,-.05,-.073);
  outline.bezierCurveTo(-.023,-.092,.002,-.085,.032,-.071);
  outline.lineTo(.108,-.047);outline.quadraticCurveTo(.17,-.038,.252,-.025);
  outline.bezierCurveTo(.278,-.036,.331,-.020,.350,.021);
  outline.bezierCurveTo(.37,.064,.352,.104,.325,.126);
  outline.bezierCurveTo(.303,.144,.264,.144,.241,.133);
  outline.lineTo(.194,.11); outline.lineTo(.054,.081);
  outline.bezierCurveTo(.016,.096,-.047,.088,-.072,.018);
  return outline;
}

function sheave(group:T.Group,f:Finishes,center:T.Vector2,z:number,r:number,direction:number) {
  const d=direction;
  turned(group,f.alloy,at(center,z),transverse,[
    [.010,0],[.020,-d*.001],[r,-d*.010],[r+.001,-d*.013],[r-.002,-d*.016],
    [.028,-d*.009],[.016,-d*.012],[.009,-d*.012],[.009,0],
  ],48);
}

function primaryDrive(assembly:MakeAssembly,f:Finishes){
  const fan=assembly("Ön varyatör sabit kanadı",[-.03,-.26,-.85],2);
  sheave(fan,f,primary,-.106,.060,1);
  for(let i=0;i<16;i++){
    const a=i*TAU/16;
    const vane=new T.Shape();
    vane.moveTo(.02,0);vane.quadraticCurveTo(.038,.001,.056,.018);
    vane.lineTo(.054,.021);vane.quadraticCurveTo(.037,.006,.021,.004);vane.closePath();
    plate(fan,f.alloy,at(primary,-.125),transverse,vane,.008,.0004).rotation.z=a;
  }
  const movable=assembly("Ön varyatör hareketli kasnağı",[-.03,-.17,-.43],2);
  sheave(movable,f,primary,-.091,.059,-1);
  for(let i=0;i<6;i++){
    const a=i*TAU/6+.17;
    const rail=new T.Shape();
    rail.moveTo(.018,-.003);rail.lineTo(.05,.004);rail.lineTo(.05,.006);rail.lineTo(.017,.001);rail.closePath();
    plate(movable,f.darkAlloy,at(primary,-.083),transverse,rail,.004,.0003).rotation.z=a;
  }
  const collar=assembly("Ön varyatör burcu",[.06,-.31,-.57],3);
  ring(collar,f.rotor,at(primary,-.093),transverse,.0095,.014,.042);
  const ramp=assembly("Baga yuvası arka rampası",[-.04,-.035,-.57],2);
  const lobes=new T.Shape();
  for(let i=0;i<=72;i++){
    const angle=i*TAU/72, radius=.042+.005*Math.cos(3*angle);
    if(!i)lobes.moveTo(radius,0);else lobes.lineTo(radius*Math.cos(angle),radius*Math.sin(angle));
  }
  opening(lobes,0,0,.010);
  plate(ramp,f.alloy,at(primary,-.063),transverse,lobes,.004);
  for(let i=0;i<6;i++){
    const a=i*TAU/6+.38, cx=primary.x+.036*Math.cos(a),cy=primary.y+.036*Math.sin(a);
    const roller=assembly(`Varyatör ağırlığı ${i+1}`,[-.055+.132*Math.cos(a),-.12+.12*Math.sin(a),-.70],3);
    const axis:Point=[-Math.sin(a),Math.cos(a),0];
    ring(roller,f.satin,[cx,cy,-.074],axis,.004,.009,.0125,18);
    ring(roller,f.alloy,[cx,cy,-.074],axis,.002,.0042,.0115,16);
  }
  const nut=assembly("Ön varyatör flanşlı somunu",[.095,-.31,-.91],3);
  ring(nut,f.rotor,at(primary,-.128),transverse,.007,.014,.007,6);
  ring(nut,f.alloy,at(primary,-.122),transverse,.007,.015,.0025);
}

function secondaryDrive(assembly:MakeAssembly,f:Finishes) {
  const inner=assembly("Arka kasnak sabit yanağı",[-.31,-.19,-.30],2);
  sheave(inner,f,clutch,-.091,.069,-1);
  const outer=assembly("Arka kasnak hareketli yanağı",[-.38,-.16,-.49],2);
  sheave(outer,f,clutch,-.105,.069,1);
  ring(outer,f.darkAlloy,at(clutch,-.121),transverse,.014,.023,.024);
  const contra=assembly("Arka varyatör baskı yayı",[-.43,-.05,-.65],2);
  coil(contra,f.darkAlloy,at(clutch,-.117),at(clutch,-.141),.023,.0025,4.3);
  const carrier=assembly("Santrifüj debriyaj taşıyıcısı",[-.52,-.12,-.72],2);
  ring(carrier,f.alloy,at(clutch,-.139),transverse,.01,.046,.006);
  const lining=material(0x73584a,.05,.82);
  for(let i=0;i<3;i++){
    const a=i*TAU/3+.27;
    const p=assembly(`Debriyaj pabucu ${i+1}`,[-.60+.14*Math.cos(a),-.14+.14*Math.sin(a),-.69],2);
    const shoe=new T.Shape();
    shoe.absarc(0,0,.052,.10,1.77,false);
    shoe.absarc(0,0,.037,1.77,.10,true);shoe.closePath();
    opening(shoe,.043,.009,.003);plate(p,f.darkAlloy,at(clutch,-.154),transverse,shoe,.012).rotation.z=a;
    const pad=new T.Shape();
    pad.absarc(0,0,.056,.16,1.7,false);pad.absarc(0,0,.052,1.7,.16,true);pad.closePath();
    plate(p,lining,at(clutch,-.154),transverse,pad,.013,.0004).rotation.z=a;
    const spring=assembly(`Debriyaj pabuç yayı ${i+1}`,[-.69+.16*Math.cos(a),-.16+.16*Math.sin(a),-.78],3);
    const end=(r:number,t:number):Point=>[clutch.x+r*Math.cos(t),clutch.y+r*Math.sin(t),-.149];
    coil(spring,f.rotor,end(.031,a+.61),end(.033,a+1.49),.002,.00075,6);
  }
  const drum=assembly("Havalandırmalı debriyaj tası",[-.48,-.30,-.90],2);
  ring(drum,f.darkAlloy,at(clutch,-.150),transverse,.057,.060,.019,48);
  const face=new T.Shape();face.absarc(0,0,.060,0,TAU,false);opening(face,0,0,.0093);
  for(let i=0;i<10;i++){
    const a=i*TAU/10;
    const hole=new T.Path();
    hole.absellipse(.042*Math.cos(a),.042*Math.sin(a),.009,.0037,0,TAU,true,a+.8);face.holes.push(hole);
  }
  plate(drum,f.rotor,at(clutch,-.162),transverse,face,.003,.0006);
  const nut=assembly("Debriyaj tası somunu",[-.56,-.34,-.95],3);
  ring(nut,f.alloy,at(clutch,-.165),transverse,.008,.013,.007,6);
}

function gear(group:T.Group,f:Finishes,center:Point,r:number,teeth:number,width:number,bore=.0075) {
  const shape=new T.Shape();
  for(let i=0;i<teeth;i++){
    for(const [step,ratio] of [[0,.91],[.19,.91],[.32,1],[.61,1],[.76,.91]]) {
      const a=TAU*(i+step)/teeth,x=r*ratio*Math.cos(a),y=r*ratio*Math.sin(a);
      if(!i && step===0)shape.moveTo(x,y);else shape.lineTo(x,y);
    }
  }
  shape.closePath();opening(shape,0,0,bore);
  if(r>.031)for(let i=0;i<5;i++)opening(shape,.022*Math.cos(i*TAU/5),.022*Math.sin(i*TAU/5),.0045);
  plate(group,f.rotor,center,transverse,shape,width,.0003);
}

export function buildTransmission(assembly:MakeAssembly,f:Finishes,showTvsMark = true) {
  const back=assembly("CVT taşıyıcı motor karteri",[-.135,-.065,-.22],2);
  const inner=caseOutline();
  opening(inner,0,0,.024);opening(inner,clutch.x-wheelAxis.x,clutch.y-wheelAxis.y,.018);
  opening(inner,primary.x-wheelAxis.x,primary.y-wheelAxis.y,.023);
  plate(back,f.alloy,at(wheelAxis,-.069),transverse,inner,.018,.002);
  buildTransmissionCover(assembly,f,showTvsMark);
  const belt=assembly("Çentikli V kayışı",[-.16,-.24,-.53],2);
  driveBelt(belt,f);
  primaryDrive(assembly,f);
  secondaryDrive(assembly,f);
  const pivot:Point=at(wheelAxis,-.048);
  const final=assembly("Son aktarım çıkış dişlisi",[-.48,-.34,.13],2);
  gear(final,f,pivot,.043,36,.010,.0104);
  const outputShaft=assembly("Son aktarım çıkış mili",[-.48,-.34,.28],2);
  rod(outputShaft,f.rotor,at(wheelAxis,-.064),at(wheelAxis,.053),.009,.009,24);
  for(let i=0;i<12;i++){
    const a=i*TAU/12;
    const flute:Point=[wheelAxis.x+.009*Math.cos(a),wheelAxis.y+.009*Math.sin(a),-.05];
    rod(outputShaft,f.alloy,flute,[flute[0],flute[1],-.034],.00125,.00125,5);
  }
  const thrust=assembly("Son aktarım dayanma pulu",[-.48,-.34,.19],3);
  ring(thrust,f.rotor,at(wheelAxis,-.0365),transverse,.0092,.0155,.0022);
  const clip=assembly("Son aktarım mili segmanı",[-.48,-.34,.23],3);
  const clipShape=new T.Shape();
  clipShape.absarc(0,0,.0128,.20,TAU-.20,false);
  clipShape.absarc(0,0,.0090,TAU-.20,.20,true);
  clipShape.closePath();
  plate(clip,f.darkAlloy,at(wheelAxis,-.0348),transverse,clipShape,.0012,.00015);
  const idler=assembly("Ara aktarma dişlisi",[-.34,-.36,.09],2);
  gear(idler,f,at(gearPivot,-.048),.020,16,.009);
  gear(idler,f,at(gearPivot,-.059),.033,27,.008);
  const input=assembly("Redüksiyon giriş pinyonu",[-.25,-.31,.07],2);
  gear(input,f,at(clutch,-.06),.018,15,.010);
  rod(input,f.rotor,at(clutch,-.162),at(clutch,-.05),.008);
}

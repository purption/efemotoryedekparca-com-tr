import * as T from "three";
import { mesh, tube, type Finishes, type Point } from "./surfaces";
import { bolt, ring, transverse, type MakeAssembly } from "./mechanical-shapes";

// The outer CVT casting follows both pulleys and the low final-drive pocket.
// Stations run from the rear hub to the forward variator: x, low y, high y and crown depth.
const stations = [
  [-.715,.216,.241,.006],[-.709,.191,.255,.012],[-.693,.171,.278,.024],
  [-.668,.159,.297,.033],[-.631,.162,.306,.035],[-.59,.177,.320,.038],
  [-.554,.181,.329,.040],[-.525,.187,.332,.036],[-.473,.207,.334,.024],
  [-.421,.218,.344,.018],[-.377,.224,.358,.027],[-.343,.234,.367,.034],
  [-.314,.249,.361,.03],[-.289,.273,.344,.019],[-.277,.300,.329,.008],
  [-.275,.313,.320,.003],
];
const segments = (stations.length - 1) * 3;
const top = new T.CatmullRomCurve3(stations.map(([x,,y,d]) => new T.Vector3(x,y,d)), false,"catmullrom",.35).getPoints(segments);
const bottom = new T.CatmullRomCurve3(stations.map(([x,y]) => new T.Vector3(x,y,0)), false,"catmullrom",.35).getPoints(segments);
const faceEdge = -.146;

function crown(q: number) {
  return Math.pow(Math.max(0,1-q*q),.58);
}

function faceZ(x: number,y: number) {
  const next = top.findIndex(p => p.x >= x);
  const j = Math.max(1,next === -1 ? segments : next);
  const t = T.MathUtils.clamp((x-top[j-1].x)/(top[j].x-top[j-1].x),0,1);
  const low = T.MathUtils.lerp(bottom[j-1].y,bottom[j].y,t);
  const high = T.MathUtils.lerp(top[j-1].y,top[j].y,t);
  const depth = T.MathUtils.lerp(top[j-1].z,top[j].z,t);
  return faceEdge-depth*crown(2*(y-low)/(high-low)-1);
}

function casingShell() {
  const positions:number[]=[], indices:number[]=[], uvs:number[]=[];
  const faceSteps=18;
  let pitch=0;
  for(let i=0;i<=segments;i++){
    const {x,y:high,z:depth}=top[i],low=bottom[i].y;
    const row:[number,number][]=[[low+.003,-.082],[low,-.086],[low,-.138]];
    for(let j=0;j<=faceSteps;j++){
      const q=Math.sin(Math.PI*(j/faceSteps-.5));
      row.push([T.MathUtils.lerp(low,high,(q+1)/2),faceEdge-depth*crown(q)]);
    }
    row.push([high,-.138],[high,-.086],[high-.003,-.082],[high-.005,-.085],[high-.003,-.138]);
    for(let j=faceSteps;j>=0;j--){
      const q=Math.sin(Math.PI*(j/faceSteps-.5));
      row.push([T.MathUtils.lerp(low+.0025,high-.0025,(q+1)/2),faceEdge+.0027-depth*crown(q)]);
    }
    row.push([low+.003,-.138],[low+.005,-.085]);
    pitch=row.length;
    for(let j=0;j<pitch;j++){
      positions.push(x,row[j][0],row[j][1]);
      uvs.push(i/segments,j/pitch);
      if(i===segments)continue;
      const a=i*pitch+j,b=i*pitch+(j+1)%pitch;
      indices.push(a,b,a+pitch,b,b+pitch,a+pitch);
    }
  }
  for(const i of [0,segments]){
    const row=i*pitch;
    for(let j=1;j<pitch-1;j++){
      if(i===0)indices.push(row,row+j+1,row+j);
      else indices.push(row,row+j,row+j+1);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));
  g.setIndex(indices);g.computeVertexNormals();return g;
}

// A cast fin rises out of the crowned surface. Taper both ends into the casting.
function rib(group:T.Group,finish:T.Material,start:[number,number],end:[number,number],bow:number,height:number) {
  const pos:number[]=[],indices:number[]=[];
  for(let i=0;i<=12;i++){
    const t=i/12,x=T.MathUtils.lerp(start[0],end[0],t);
    const y=T.MathUtils.lerp(start[1],end[1],t)+bow*Math.sin(Math.PI*t);
    const weight=.12+.88*Math.sin(Math.PI*t)**.5;
    for(const [dy,dz] of [[-.0026,0],[-.0008,height],[.0008,height],[.0026,0]]) {
      const yy=y+dy*weight;
      pos.push(x,yy,faceZ(x,yy)-dz*weight-.00015);
    }
    if(i===12)continue;
    for(let j=0;j<3;j++){
      const a=i*4+j;indices.push(a,a+1,a+4,a+1,a+5,a+4);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();
  mesh(group,g,finish);
}

// Small raised lettering follows the curved left-hand service cover.
function coverMark(group:T.Group,finish:T.Material) {
  const glyphs = [
    [[0,1],[.94,1],[.94,.77],[.61,.77],[.61,0],[.31,0],[.31,.77],[0,.77]],
    [[1.01,1],[1.31,1],[1.48,.27],[1.77,1],[2.05,1],[1.58,0],[1.26,0]],
    [[3.03,.96],[2.43,1],[2.20,.93],[2.08,.77],[2.11,.59],[2.24,.48],
     [2.67,.34],[2.71,.25],[2.60,.21],[2.07,.24],[2.03,.04],[2.64,0],
     [2.89,.08],[3.01,.23],[2.98,.43],[2.84,.53],[2.42,.67],[2.38,.74],[2.49,.79],[2.96,.76]],
  ];
  for(const glyph of glyphs){
    const shape=new T.Shape(glyph.map(([x,y])=>new T.Vector2(x,y)));
    const geo=new T.ShapeGeometry(shape),p=geo.getAttribute("position");
    for(let i=0;i<p.count;i++){
      const y=.231+p.getY(i)*.014;
      const x=-.578-(p.getX(i)+p.getY(i)*.12)*.0158;
      p.setXYZ(i,x,y,faceZ(x,y)-.0021);
    }
    geo.computeVertexNormals();mesh(group,geo,finish);
  }
}

export function buildTransmissionCover(assembly:MakeAssembly,f:Finishes,showTvsMark = true) {
  const cap=assembly("Varyatör dış kapağı",[-.24,.07,-.80],1);
  const casting=f.darkAlloy.clone();
  casting.color.setHex(0x24272a);casting.metalness=.64;casting.roughness=.59;
  casting.bumpMap=casting.roughnessMap;casting.bumpScale=.00016;
  mesh(cap,casingShell(),casting);
  for(let i=0;i<5;i++){
    const d=i*.0084;
    rib(cap,casting,[-.651+i*.007,.265+d*.46],[-.383-i*.011,.281+d],.0084,.0035);
  }
  for(let i=0;i<3;i++){
    rib(cap,casting,[-.676+i*.018,.196+i*.004],[-.646+i*.027,.187+i*.008],-.0038,.0018);
  }
  // The inspection pocket is outlined by two low moulded beads around its badge.
  for(const scale of [1,.92]){
    const rim:Point[]=[];
    for(let i=0;i<36;i++){
      const a=2*Math.PI*i/36;
      const x=-.60+.077*scale*Math.cos(a);
      const y=.237+.038*scale*Math.sin(a)+.11*(x+.60);
      rim.push([x,y,faceZ(x,y)-.00045]);
    }
    tube(cap,casting,rim,scale===1?.00165:.00075,6,true);
  }
  if (showTvsMark) coverMark(cap,f.alloy);
  const screws:[number,number][]=[[-.698,.206],[-.658,.174],[-.546,.195],[-.429,.230],
    [-.314,.264],[-.299,.327],[-.352,.353],[-.49,.321],[-.638,.293]];
  for(const [i,[x,y]] of screws.entries()){
    const z=faceZ(x,y)-.0013;
    ring(cap,casting,[x,y,z],transverse,.0025,.0064,.0046,16);
    const fastener=assembly(`CVT kapak cıvatası ${i+1}`,[-.24+(x+.50)*.5,.07+(y-.26)*.65,-.98],3);
    bolt(fastener,f,[x,y,z-.0028],[0,0,-1],.0038,.017);
  }
}

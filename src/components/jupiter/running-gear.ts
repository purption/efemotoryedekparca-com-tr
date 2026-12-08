import * as T from "three";
import { material, mesh, rod, tube, type Finishes, type Point } from "./surfaces";
import { bolt, coil, opening, plate, ring, transverse, turned, wheelBearing, type MakeAssembly } from "./mechanical-shapes";


const axleY=.2334;
const fullTurn=2*Math.PI;

// The tyre crown is displaced into swept V grooves. The rounded shoulder and the
// raised sidewall rings remain continuous as the wheel is viewed from either side.
function tireCasing(parent:T.Group, f:Finishes, x:number) {
  const profile=[
    [.147,-.032],[.150,-.038],[.159,-.042],[.174,-.0445],[.191,-.046],[.205,-.045],
    [.215,-.041],[.223,-.034],[.229,-.025],[.232,-.014],[.2334,-.004],[.2334,.004],
    [.232,.014],[.229,.025],[.223,.034],[.215,.041],[.205,.045],[.191,.046],
    [.174,.0445],[.159,.042],[.150,.038],[.147,.032],[.147,-.032],
  ];
  const pitch=[[0,0],[.09,0],[.13,1],[.21,1],[.245,0],[.52,0],[.575,1],[.64,1],[.677,0],[.87,0]];
  const repeats=34, count=repeats*pitch.length, vertices:number[]=[],uv:number[]=[], indices:number[]=[];
  for(let row=0;row<profile.length;row++){
    const [radius,z]=profile[row], shoulder=Math.abs(z)/.046;
    const crown=T.MathUtils.clamp((radius-.204)/.020,0,1);
    for(let key=0;key<count;key++){
      const cell=Math.floor(key/pitch.length), slot=key%pitch.length, [phase,depth]=pitch[slot];
      const shortCut=slot>=6 && slot<=7;
      const shortDepth=shortCut ? T.MathUtils.clamp((shoulder-.13)*2.2,0,1) : 1;
      const sweep=.47*shoulder+.18*shoulder*shoulder+(z>0?.085:0)+(cell%2?.025:0);
      const a=fullTurn*(cell+phase+sweep)/repeats, r=radius-.0034*depth*crown*shortDepth;
      vertices.push(x+r*Math.cos(a),axleY+r*Math.sin(a),z);
      uv.push(key/count,row/(profile.length-1));
      if(row<profile.length-1){
        const left=row*count+key, right=row*count+(key+1)%count;
        indices.push(left,right,right+count,left,right+count,left+count);
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices); geometry.computeVertexNormals();mesh(parent,geometry,f.rubber);
  for(const s of [-1,1]) {
    turned(parent,f.tread,[x,axleY,0],transverse,[[.158,s*.0418],[.160,s*.0430],[.161,s*.0425]],72);
    turned(parent,f.tread,[x,axleY,0],transverse,[[.178,s*.0450],[.179,s*.0457],[.18,s*.0451]],72);
  }
}

function sweptSpokes(rim:T.Group,f:Finishes,x:number){
  const spoke=new T.Shape();
  spoke.moveTo(.021,-.021);
  spoke.bezierCurveTo(.049,-.027,.068,-.021,.084,-.009);
  spoke.bezierCurveTo(.111,.011,.12,.040,.141,.025);
  spoke.lineTo(.145,.028);spoke.lineTo(.136,.055);
  spoke.bezierCurveTo(.118,.066,.106,.044,.089,.029);
  spoke.bezierCurveTo(.070,.013,.046,.008,.025,.025);spoke.closePath();
  const window=new T.Path();
  window.moveTo(.053,-.007);window.bezierCurveTo(.069,-.010,.080,-.003,.091,.008);
  window.bezierCurveTo(.105,.023,.112,.038,.12,.042);
  window.bezierCurveTo(.105,.038,.094,.022,.084,.015);
  window.bezierCurveTo(.074,.005,.064,-.001,.053,-.007);spoke.holes.push(window);
  const edge=new T.Shape();
  edge.moveTo(.028,-.017);edge.bezierCurveTo(.060,-.031,.080,-.016,.092,-.002);
  edge.bezierCurveTo(.107,.016,.124,.043,.141,.031);
  edge.lineTo(.14,.035);edge.bezierCurveTo(.122,.047,.108,.023,.088,.003);
  edge.bezierCurveTo(.073,-.013,.052,-.022,.028,-.012);edge.closePath();
  for(let i=0;i<5;i++){
    const a=fullTurn*i/5-.29;
    const casting=plate(rim,f.darkAlloy,[x,axleY,-.018],transverse,spoke,.036,.0013);
    casting.rotation.z=a;
    for(const side of [-1,1]){
      const face=plate(rim,f.chrome,[x,axleY,side>0?.0195:-.0204],transverse,edge,.0008,.00035);
      face.rotation.z=a;
      const bead:Point[]=[[.045,.010,.0195],[.068,.009,.0195],[.087,.026,.020],[.112,.052,.020],[.135,.055,.020]];
      tube(rim,f.rotor,bead.map(([u,w,z])=>[x+u*Math.cos(a)-w*Math.sin(a),axleY+u*Math.sin(a)+w*Math.cos(a),z*side]),.0012,5);
    }
  }
}

function brushedBrakeTrack(group:T.Group,x:number) {
  const track=new T.Shape();
  track.absarc(0,0,.109,0,fullTurn,false);opening(track,0,0,.078);
  for(let i=0;i<18;i++)for(const [j,r] of [.0854,.0932,.1013].entries()) {
    const a=fullTurn*i/18+.054*j;
    opening(track,r*Math.cos(a),r*Math.sin(a),.0023);
  }
  const steel=material(0x656865,.76,.55);
  // A circumferential roughness texture follows the pad sweep on the rotor face.
  const size=192, pixels=new Uint8Array(size*size*4);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const r=Math.hypot(i+.5-size/2,j+.5-size/2);
    const level=Math.round(189+22*Math.sin(r*1.6)+17*Math.cos(r*.54)+7*Math.sin(i*2.27+j*.92));
    const k=(j*size+i)*4;
    pixels[k]=pixels[k+1]=pixels[k+2]=level;pixels[k+3]=255;
  }
  const finish=new T.DataTexture(pixels,size,size,T.RGBAFormat);
  finish.magFilter=T.LinearFilter;finish.minFilter=T.LinearFilter;finish.needsUpdate=true;
  steel.roughnessMap=finish;
  const item=plate(group,steel,[x,axleY,-.052],transverse,track,.0036,.00015);
  const pos=item.geometry.getAttribute("position"),uv=item.geometry.getAttribute("uv");
  for(let i=0;i<pos.count;i++)uv.setXY(i,.5+pos.getX(i)/.219,.5+pos.getY(i)/.219);
  for (const radius of [.081,.088,.097,.106]) {
    turned(group,steel,[x,axleY,0],transverse,[[radius,-.05216],[radius+.00038,-.05216]],80);
  }
}

function frontDisc(assembly:MakeAssembly,f:Finishes,x:number){
  const disc=assembly("Ön delikli fren diski",[.32,.15,-.40],2);
  brushedBrakeTrack(disc,x);
  const shape=new T.Shape();shape.absarc(0,0,.0784,0,fullTurn,false);opening(shape,0,0,.031);
  for(let i=0;i<5;i++){
    const a=fullTurn*i/5, h=new T.Path();
    const xy=(r:number,theta:number)=>new T.Vector2(r*Math.cos(a+theta),r*Math.sin(a+theta));
    const p=xy(.046,.16), c1=xy(.055,.13), c2=xy(.066,.22), q=xy(.067,.33);
    h.moveTo(p.x,p.y);h.bezierCurveTo(c1.x,c1.y,c2.x,c2.y,q.x,q.y);
    const mid=xy(.068,.58), end=xy(.061,.66);
    h.quadraticCurveTo(mid.x,mid.y,end.x,end.y);
    const mid2=xy(.053,.58), end2=xy(.048,.40);
    h.quadraticCurveTo(mid2.x,mid2.y,end2.x,end2.y);h.closePath();shape.holes.push(h);
    const dx=.044*Math.cos(a-.14),dy=.044*Math.sin(a-.14);
    opening(shape,dx,dy,.0031);
    const screw=assembly(`Ön disk bağlantı vidası ${i+1}`,[.36+dx*.85,.18+dy*.85,-.53],3);
    bolt(screw,f,[x+dx,axleY+dy,-.054],[0,0,-1],.0048,.014);
  }
  plate(disc,f.darkAlloy,[x,axleY,-.0517],transverse,shape,.0034,.00016);
  const carrier=assembly("Ön fren kaliper taşıyıcısı",[.19,.19,-.28],2);
  const bracketShape=new T.Shape();
  bracketShape.moveTo(-.019,-.038);bracketShape.lineTo(.015,-.041);bracketShape.lineTo(.02,-.031);
  bracketShape.lineTo(.006,-.022);bracketShape.lineTo(.006,.021);bracketShape.lineTo(.018,.029);
  bracketShape.lineTo(.012,.040);bracketShape.lineTo(-.014,.030);bracketShape.closePath();
  opening(bracketShape,-.005,-.029,.003);opening(bracketShape,-.004,.019,.003);
  const calX=x-.078,calY=axleY+.045;
  plate(carrier,f.darkAlloy,[calX,calY,-.070],transverse,bracketShape,.013);
  const caliper=assembly("Ön hidrolik fren kaliperi",[.17,.29,-.36],2);
  const casting=new T.Shape();casting.moveTo(-.020,-.022);
  casting.bezierCurveTo(-.033,0,-.021,.027,-.002,.029);casting.lineTo(.020,.021);casting.lineTo(.023,-.016);
  casting.quadraticCurveTo(.012,-.030,-.020,-.022);
  opening(casting,0,0,.0115);
  plate(caliper,f.darkAlloy,[calX,calY,-.087],transverse,casting,.022,.002);
  rod(caliper,f.darkAlloy,[calX+.013,calY-.016,-.078],[calX+.013,calY-.016,-.038],.006);
  rod(caliper,f.darkAlloy,[calX+.008,calY+.017,-.079],[calX+.008,calY+.017,-.038],.006);
  const piston=assembly("Kaliper pistonu",[.20,.30,-.47],3);
  ring(piston,f.rotor,[calX,calY,-.071],transverse,.0088,.0113,.018);
  for(const [i,z] of [-.057,-.047].entries()){
    const pad=assembly(i?"Ön dış fren balatası":"Ön iç fren balatası",[.25+.055*i,.32,-.55-i*.06],2);
    const padFace=new T.Shape();padFace.moveTo(-.014,-.022);padFace.quadraticCurveTo(-.021,0,-.01,.022);
    padFace.lineTo(.006,.019);padFace.lineTo(.012,.012);padFace.lineTo(.010,-.017);padFace.closePath();
    plate(pad,f.darkAlloy,[calX,calY,z],transverse,padFace,.002,.0003);
    plate(pad,f.tread,[calX,calY,z+.001],transverse,padFace,.003,.0003);
  }
  const line=assembly("Ön fren hortumu ve rakorları",[.10,.17,-.27],1);
  tube(line,f.black,[
    [calX,calY+.015,-.085],[.525,.286,-.086],[.492,.324,-.080],
    [.443,.394,-.054],[.401,.466,-.032],[.371,.532,-.028],
    [.335,.64,-.045],[.306,.796,-.048],[.263,.93,.097],[.219,1.01,.19],
  ],.0034);
  ring(line,f.alloy,[calX,calY+.015,-.085],transverse,.0023,.0066,.004);
}

function rearBrake(assembly:MakeAssembly,f:Finishes,x:number){
  const drum=assembly("Arka kampana ve fren tablası",[-.39,-.05,.34],2);
  ring(drum,f.darkAlloy,[x,axleY,.022],transverse,.055,.063,.035,44);
  ring(drum,f.alloy,[x,axleY,.046],transverse,.012,.062,.006,44);
  for(let i=0;i<2;i++){
    const shoe=assembly(`Arka kampana pabucu ${i+1}`,[-.37+.13*i,-.16,.45+.08*i],2);
    const lining=new T.Shape();lining.absarc(0,0,.054,.15,Math.PI-.12,false);lining.absarc(0,0,.044,Math.PI-.12,.15,true);lining.closePath();
    const item=plate(shoe,f.alloy,[x,axleY,.006],transverse,lining,.019);
    item.rotation.z=Math.PI*i;
    const outer=new T.Shape();outer.absarc(0,0,.0559,.23,Math.PI-.23,false);outer.absarc(0,0,.052,Math.PI-.23,.23,true);outer.closePath();
    plate(shoe,f.tread,[x,axleY,.006],transverse,outer,.019,0).rotation.z=Math.PI*i;
    const spring=assembly(`Kampana geri çekme yayı ${i+1}`,[-.55+i*.13,-.17,.54],3);
    const dx=i?.037:-.037;
    coil(spring,f.rotor,[x+dx,axleY-.016,.028],[x+dx,axleY+.016,.028],.0022,.0008,7);
  }
  const arm=assembly("Arka fren kamı ve kumanda kolu",[-.36,-.25,.39],2);
  rod(arm,f.rotor,[x-.046,axleY,.007],[x-.046,axleY,.060],.0046);
  rod(arm,f.alloy,[x-.046,axleY,.059],[x-.018,axleY+.047,.059],.0065,.0044,8);
}

export function buildWheel(assembly: MakeAssembly, f: Finishes, x:number, front:boolean) {
  const name=front?"Ön":"Arka", direction=front?1:-1;
  const tyre=assembly(name+" yol lastiği",front?[.57,.07,-.25]:[-.91,-.08,.20],1);
  const rim=assembly(name+" beş kollu alaşım jant",front?[.18,-.04,.12]:[-.44,-.12,.06],1);
  tireCasing(tyre,f,x);
  const center:Point=[x,axleY,0];
  turned(rim,f.darkAlloy,center,transverse,[
    [.136,-.030],[.146,-.041],[.154,-.041],[.157,-.038],[.153,-.034],[.146,-.025],
    [.143,-.015],[.143,.016],[.146,.025],[.153,.034],[.157,.038],[.154,.041],[.146,.041],[.136,.03],[.136,-.03],
  ],72);
  for(const side of [-1,1]) {
    turned(rim,f.alloy,center,transverse,[[.148,.04*side],[.151,.0415*side],[.154,.041*side]],72);
  }
  sweptSpokes(rim,f,x);
  turned(rim,f.darkAlloy,center,transverse,[[.012,-.046],[.031,-.046],[.038,-.033],[.044,-.021],[.043,.017],[.03,.042],[.023,.046],[.012,.046],[.012,-.046]]);
  const stem=assembly(name+" jant sibobu",[direction*.37,.04,.21],3);
  tube(stem,f.rubber,[[x+.129,axleY+.055,.017],[x+.12,axleY+.051,.023],[x+.116,axleY+.049,.029]],.0034);
  const cap=assembly(name+" sibop kapağı",[direction*.37-.045,.025,.29],3);
  rod(cap,f.darkAlloy,[x+.116,axleY+.049,.028],[x+.110,axleY+.047,.036],.0032,.0032,10);
  for(const [i,s] of [-1,1].entries()){
    const bearing=assembly(name+(s<0?" sol":" sağ")+" göbek rulmanı",[direction*(.21+.074*i),-.17,-.29+.56*i],3);
    wheelBearing(bearing,f,[x,axleY,s*.036],.0075,.016);
    const spacer=assembly(name+(s<0?" sol":" sağ")+" teker ara burcu",[direction*(.23+.074*i),-.18,-.39+.77*i],3);
    ring(spacer,f.alloy,[x,axleY,s*.05],transverse,.0075,.0135,.019);
  }
  if(front){
    const axle=assembly("Ön teker aks mili",[.29,-.19,.52],3);
    rod(axle,f.chrome,[x,axleY,-.083],[x,axleY,.078],.0075);
    rod(axle,f.alloy,[x,axleY,.078],[x,axleY,.083],.0124,.012,6);
    const nut=assembly("Ön aks kilit somunu",[.27,-.16,-.53],3);
    ring(nut,f.alloy,[x,axleY,-.078],transverse,.0065,.012,.007,6);
    frontDisc(assembly,f,x);
  }else rearBrake(assembly,f,x);
}

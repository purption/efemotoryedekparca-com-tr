import * as T from "three";
import { cover, loft, mesh, oval, rod, sidePatch, sidePoint, tube, v, type Finishes, type Point } from "./surfaces";

const axleHeight = .2334;

// Axial tyre and casting profiles are revolved about Z, which is the wheel axis.
function revolve(parent: T.Group, material: T.Material, profile: [number, number][], x: number, y: number) {
  const item = mesh(parent, new T.LatheGeometry(profile.map(([radius, z]) => new T.Vector2(radius,z)),72),material);
  item.rotation.x = Math.PI/2;
  item.position.set(x,y,0);
}

export function buildWheel(assembly: MakeAssembly, f: Finishes, x: number, front: boolean) {
  const tire=assembly(front ? "Ön lastik" : "Arka lastik",front ? [.31,.01,.26] : [-.36,.01,-.25]);
  const group=assembly(front ? "Ön alaşım jant" : "Arka alaşım jant",front ? [.19,.04,-.08] : [-.24,.04,.07]);
  const y = axleHeight;
  revolve(tire,f.rubber,[
    [.147,-.035],[.154,-.041],[.174,-.044],[.193,-.046],[.207,-.044],
    [.221,-.036],[.23,-.022],[.2334,-.007],[.2334,.007],[.23,.022],[.221,.036],
    [.207,.044],[.193,.046],[.174,.044],[.154,.041],[.147,.035],[.147,-.035],
  ],x,y);
  revolve(group,f.darkAlloy,[
    [.137,-.032],[.146,-.041],[.155,-.041],[.157,-.038],[.151,-.035],[.145,-.026],
    [.143,.026],[.151,.035],[.157,.038],[.155,.041],[.146,.041],[.137,.032],[.137,-.032],
  ],x,y);
  for(const side of [-1,1]) {
    revolve(group,f.alloy,[[.151,.0395*side],[.154,.042*side],[.155,.041*side]],x,y);
    revolve(tire,f.tread,[[.181,.0451*side],[.182,.0462*side],[.184,.0458*side]],x,y);
    for(let i=0;i<42;i++){
      const angle=(i/42)*Math.PI*2 + (side>0 ? .037 : 0);
      const path: Point[]=[];
      for(const [delta,r,z] of [[0,.234,.003],[.014,.232,.016],[.035,.228,.027],[.062,.221,.037],[.078,.212,.043]]) {
        path.push([x+Math.cos(angle+delta)*r,y+Math.sin(angle+delta)*r,side*z]);
      }
      tube(tire,f.tread,path,.00145,4);
    }
  }
  rod(group,f.darkAlloy,[x,y,-.049],[x,y,.051],.045,.045,30);
  rod(group,f.alloy,[x,y,-.059],[x,y,.059],.027,.027,22);
  for (let spoke=0; spoke<5;spoke++) for(const branch of [-1,1]) {
    const rotation = spoke*Math.PI*2/5;
    const rotate = (radius: number,delta: number,z: number):Point => [
      x+radius*Math.cos(rotation+delta), y+radius*Math.sin(rotation+delta),z,
    ];
    const outline=[
      rotate(.033,-.16,.014),rotate(.074,.008,.014),rotate(.099,.12+branch*.07,.016),
      rotate(.142,.23+branch*.197,.021),rotate(.146,.34+branch*.19,.017),
      rotate(.106,.31+branch*.12,.012),rotate(.07,.22,.01),rotate(.033,.29,.012),
    ];
    mesh(group,cover(outline,rotate(.091,.19+branch*.065,.015),[0,0,1],.013),f.darkAlloy);
    const lip: Point[]=[rotate(.055,.079,.024),rotate(.083,.105,.026),rotate(.105,.17+branch*.08,.028),rotate(.14,.276+branch*.19,.026)];
    tube(group,f.alloy,lip,.0026,5);
  }
  for(const side of [-1,1]) {
    rod(group,f.chrome,[x,y,.052*side],[x,y,.06*side],.016,.013,6);
    for(let i=0;i<4;i++){
      const a=Math.PI/4+i*Math.PI/2, px=x+Math.cos(a)*.031, py=y+Math.sin(a)*.031;
      rod(group,f.alloy,[px,py,.044*side],[px,py,.049*side],.004,.0035,6);
    }
  }
  if(front) {
    const brake=assembly("Ön fren diski",[.20,.09,.49]);
    const disc=new T.Shape();
    disc.absarc(0,0,.11,0,Math.PI*2,false);
    function hole(cx:number,cy:number,r:number) {
      const cut=new T.Path();cut.absarc(cx,cy,r,0,Math.PI*2,true);disc.holes.push(cut);
    }
    hole(0,0,.035);
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10;
      hole(Math.cos(a)*.098,Math.sin(a)*.098,.0033);
      hole(Math.cos(a+.06)*.088,Math.sin(a+.06)*.088,.0028);
    }
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5;
      hole(Math.cos(a)*.064,Math.sin(a)*.064,.0155);
    }
    const rotor=mesh(brake,new T.ExtrudeGeometry(disc,{depth:.004,bevelEnabled:false,curveSegments:10}),f.rotor);
    rotor.position.set(x,y,.046);
    for(let i=0;i<5;i++) {
      const a=i*Math.PI*2/5+.38,px=x+Math.cos(a)*.059,py=y+Math.sin(a)*.059;
      rod(brake,f.darkAlloy,[px,py,.049],[px,py,.053],.004,.004,6);
    }
    revolve(brake,f.alloy,[[.103,.0504],[.104,.0504]],x,y);
    revolve(brake,f.darkAlloy,[[.0768,.0503],[.078,.0503]],x,y);
  } else {
    rod(group,f.alloy,[x,y,-.055],[x,y,-.07],.07,.066,36);
  }
}

type MakeAssembly = (name:string, offset:Point) => T.Group;

export function buildChassis(assembly:MakeAssembly, f:Finishes) {
  const frame=assembly("Şasi ve iskelet",[0,.012,0]);
  for(const s of [-1,1]) {
    const main:Point[]=[[.31,.847,.051],[.343,.637,.071],[.291,.382,.094],[.222,.241,.135],
      [.098,.216,.15],[-.142,.218,.149],[-.275,.303,.139],[-.375,.415,.121],[-.464,.454,.113]];
    tube(frame,f.darkAlloy,main.map(([x,y,z])=>[x,y,z*s]),.018,10);
    const top:Point[]=[[-.223,.262,.124],[-.259,.413,.127],[-.288,.586,.147],
      [-.39,.655,.158],[-.595,.709,.15],[-.788,.737,.106]];
    tube(frame,f.darkAlloy,top.map(([x,y,z])=>[x,y,z*s]),.016,10);
    tube(frame,f.darkAlloy,[[-.42,.419,.113*s],[-.53,.527,.125*s],[-.666,.68,.139*s]],.013);
    rod(frame,f.darkAlloy,[-.36,.381,-.131],[-.36,.381,.131],.014);
  }
  for(const [x,y,w] of [[-.75,.73,.106],[-.43,.646,.143],[-.232,.267,.13],[.12,.217,.149]]) {
    rod(frame,f.darkAlloy,[x,y,-w],[x,y,w],.014);
  }
  rod(frame,f.darkAlloy,[.342,.594,0],[.253,.957,0],.034,.03);
  const tank=assembly("Taban altı yakıt deposu",[.015,-.068,-.27]);
  mesh(tank,loft("x",[[-.207,.225,.253,.07],[-.176,.20,.271,.126],[-.045,.183,.272,.14],
    [.114,.18,.27,.14],[.206,.193,.268,.128],[.24,.224,.258,.087]],.52),f.darkAlloy);
  tube(tank,f.black,[[.151,.265,-.076],[.224,.307,-.088],[.269,.433,-.108],[.304,.578,-.116],[.298,.729,-.118]],.015);
  oval(tank,f.alloy,[.297,.737,-.119],[.023,.013,.026]);

  const fork=assembly("Teleskopik ön maşa",[.145,.065,.175]);
  rod(fork,f.alloy,[.462,.565,-.071],[.462,.565,.071],.024);
  rod(fork,f.darkAlloy,[.46,.567,0],[.253,.969,0],.023,.019);
  for(const s of [-1,1]){
    rod(fork,f.chrome,[.606,.302,.062*s],[.455,.61,.062*s],.0118);
    rod(fork,f.darkAlloy,[.644,.225,.063*s],[.547,.431,.063*s],.019,.022);
    rod(fork,f.black,[.551,.422,.063*s],[.544,.437,.063*s],.024);
    oval(fork,f.alloy,[.6375,.233,.063*s],[.022,.024,.016]);
    const reflector=oval(fork,f.amber,[.584,.354,.081*s],[.01,.033,.0032]);
    reflector.rotation.z=-.43;
  }
  oval(fork,f.darkAlloy,[.57,.298,.069],[.024,.034,.021]);
  tube(fork,f.black,[[.569,.308,.074],[.54,.436,.088],[.437,.66,.105],[.368,.815,.083],[.214,1.005,.194]],.0045);

  const engine=assembly("Motor bloğu ve silindir",[-.038,-.035,.115]);
  oval(engine,f.alloy,[-.356,.292,0],[.108,.093,.095]);
  rod(engine,f.darkAlloy,[-.315,.302,0],[-.181,.352,0],.060,.050,16);
  for(let i=0;i<9;i++){
    const x=-.293+i*.012, y=.31+i*.0043;
    rod(engine,f.alloy,[x,y,0],[x+.005,y+.0018,0],.069-i*.0015,.069-i*.0015,16);
  }
  oval(engine,f.darkAlloy,[-.168,.358,0],[.033,.054,.055]);
  tube(engine,f.tread,[[-.21,.391,-.013],[-.209,.433,-.012],[-.27,.447,-.016],[-.315,.415,-.037]],.012);
  rod(engine,f.white,[-.169,.393,.012],[-.156,.415,.012],.005);
  tube(engine,f.black,[[-.153,.415,.013],[-.155,.446,.013],[-.242,.473,-.002],[-.295,.455,.023]],.0037);

  const cvt=assembly("Varyatör ve aktarma kapağı",[-.14,.023,-.33]);
  const cvtEdge:Point[]=[[-.712,.242,-.09],[-.677,.308,-.094],[-.599,.311,-.099],
    [-.512,.306,-.096],[-.407,.344,-.094],[-.336,.352,-.085],[-.287,.322,-.083],
    [-.272,.267,-.085],[-.312,.226,-.095],[-.415,.224,-.10],
    [-.543,.198,-.098],[-.629,.165,-.09],[-.685,.181,-.091]];
  mesh(cvt,cover(cvtEdge,[-.492,.263,-.103],[0,0,-1],.038),f.darkAlloy);
  for(let i=0;i<5;i++){
    const y=.23+i*.012;
    tube(cvt,f.alloy,[[-.54,y,-.132],[-.468,y+.012,-.143],[-.403,y+.027,-.136],[-.358,y+.031,-.123]],.0021,5);
  }
  for(const [x,y,z] of cvtEdge.filter((_,i)=>i%2===0)) rod(cvt,f.alloy,[x,y,z],[x,y,z-.012],.005,.0048,6);

  const shock=assembly("Arka amortisör",[-.17,.15,-.08]);
  const a=v([-.646,.273,-.109]),b=v([-.525,.602,-.109]),direction=b.clone().sub(a);
  rod(shock,f.alloy,[a.x,a.y,a.z],[b.x,b.y,b.z],.012);
  rod(shock,f.darkAlloy,[-.645,.279,-.109],[-.60,.40,-.109],.019);
  const axis=direction.clone().normalize(),U=new T.Vector3(0,0,1),V=axis.clone().cross(U);
  const coil:Point[]=[];
  for(let i=0;i<=112;i++){
    const t=i/112,angle=t*Math.PI*2*11;
    const q=a.clone().addScaledVector(direction,.1+.82*t).addScaledVector(U,.021*Math.cos(angle)).addScaledVector(V,.021*Math.sin(angle));
    coil.push([q.x,q.y,q.z]);
  }
  tube(shock,f.black,coil,.0048,6);
  for(const q of [a,b])rod(shock,f.darkAlloy,[q.x,q.y,-.131],[q.x,q.y,-.091],.018,.018);

  const muffler=assembly("Egzoz ve ısı kalkanı",[-.14,-.012,.32]);
  tube(muffler,f.darkAlloy,[[-.192,.321,.016],[-.19,.258,.047],[-.25,.196,.078],[-.388,.183,.091],[-.493,.223,.101]],.016);
  const can=mesh(muffler,loft("x",[
    [-.828,.268,.32,.034],[-.796,.239,.343,.054],[-.705,.22,.334,.059],[-.557,.19,.304,.063],
    [-.474,.186,.277,.058],[-.415,.205,.244,.03],
  ],.73),f.satin);
  can.position.z=.117;
  const shield:[number,number][]=[[-.797,.306],[-.756,.321],[-.655,.318],[-.526,.291],
    [-.473,.267],[-.49,.24],[-.575,.232],[-.687,.252],[-.776,.277]];
  mesh(muffler,sidePatch(can,shield,.008),f.chrome);
  const emboss:[number,number][]=[[-.75,.299],[-.703,.3],[-.633,.288],[-.546,.269],[-.535,.263],[-.6,.271],[-.7,.289]];
  mesh(muffler,sidePatch(can,emboss,.009),f.alloy);
  for(const [x,y] of [[-.761,.292],[-.505,.264]]) {
    const p=sidePoint(can,x,y,.008);
    rod(muffler,f.darkAlloy,p,[x,y,p[2]+.002],.0045,.0045,6);
  }
  rod(muffler,f.darkAlloy,[-.812,.286,.115],[-.837,.29,.115],.026,.026);
  rod(muffler,f.tread,[-.834,.29,.115],[-.839,.291,.115],.017,.017);
  const mudflap=assembly("Arka çamurluk ve plakalık",[-.23,.07,.04]);
  mesh(mudflap,loft("y",[
    [.334,-.89,-.869,.054],[.355,-.891,-.859,.067],[.408,-.866,-.829,.069],
    [.491,-.84,-.786,.085],[.534,-.815,-.737,.102],[.565,-.757,-.61,.091],
  ],.58),f.black);
  return frame;
}

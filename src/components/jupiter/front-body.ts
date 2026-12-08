import * as T from "three";
import { cover, loft, mesh, oval, rod, tube, v, type Finishes, type Point } from "./surfaces";
import { fixing, handed, inscription, mix, moulding, wiring, type AssemblyFactory } from "./exterior";
import { panelPrint } from "./livery";
import { inSystem } from "./disassembly";

// Paired panel edges share stations at the rubber seal around each light.
// A lower return on the wings forms the opening above the steered front wheel.
const shieldEdge:Point[]=[[.301,.952,.105],[.356,.927,.158],[.41,.902,.166],[.458,.867,.138],
  [.508,.823,.109],[.559,.765,.081],[.598,.704,.057],[.621,.646,.046],[.625,.62,.051]];
const shieldCenter:Point[]=[[.323,.962,0],[.377,.947,0],[.425,.916,0],[.474,.879,0],
  [.526,.83,0],[.572,.774,0],[.608,.71,0],[.632,.651,0],[.634,.619,0]];
const cheekEdge:Point[]=[[.301,.952,.105],[.326,.937,.174],[.349,.916,.196],[.387,.889,.207],
  [.434,.849,.212],[.485,.801,.201],[.535,.745,.181],[.564,.683,.151],[.585,.631,.123],
  [.538,.574,.126],[.472,.484,.146],[.411,.372,.163],[.384,.257,.17],[.369,.211,.164]];
const backEdge:Point[]=[[.249,.933,.093],[.255,.922,.137],[.268,.895,.158],[.284,.855,.174],
  [.296,.813,.185],[.303,.762,.191],[.307,.704,.195],[.303,.659,.198],[.298,.604,.198],
  [.288,.54,.196],[.273,.452,.195],[.26,.371,.193],[.256,.307,.188],[.28,.237,.161]];

export function buildFrontBody(assembly:AssemblyFactory,f:Finishes) {
  const center=assembly("Ön orta siperlik paneli",[.46,.185,-.02],0);
  const rows=shieldCenter.map((c,i)=>{
    const e=shieldEdge[i];
    const row=[0,.24,.55,.84,.958,1].map(t=>{
      const p=mix(c,e,t);
      // A soft central spine turns into a sharper shoulder where it meets the lamps.
      p[0]+=.013*Math.sin(t*Math.PI)-.003*Math.sin(t*2*Math.PI);
      p[1]+=.004*Math.sin(t*Math.PI);
      return p;
    });
    return [...row.slice(1).reverse().map(p=>handed(p,-1)),...row];
  });
  const fascia=moulding(center,rows,[1,.2,0],f.paint,f.black,.0035);
  panelPrint(fascia,f.brandPrint,[.90,.844,0],[1,0,0],.178);
  panelPrint(fascia,f.brandWatermark,[.90,.737,0],[1,0,0],.096);
  const branding=inscription(fascia,[.54,.908,0],[-1,0,0],.077,.023,"TVS");
  if(branding){
    const badge=assembly("Ön TVS arması",[.52,.28,.078],0);badge.add(branding);
  }
  for(const side of [-1,1]){
    const name=side===1?"Sağ":"Sol";
    const wing=assembly(name+" ön yan siperlik",[.29,.07,.47*side],0);
    const grid=cheekEdge.map((edge,i)=>{
      const back=backEdge[i];
      const arc=Math.sin(Math.PI*i/(cheekEdge.length-1));
      const profile=[0,.075,.30,.49,.54,.76,.94,1].map(t=>{
        const p=mix(edge,back,t);
        p[2]+=(.018+.031*arc)*Math.sin(Math.PI*t);
        p[0]+=.009*arc*Math.max(0,1-Math.abs((t-.51)/.26));
        p[1]+=.004*arc*Math.sin(Math.PI*t);
        return handed(p,side);
      });
      return profile;
    });
    const wingSkin=moulding(wing,grid,[.16,0,side],f.paint,f.black);
    panelPrint(wingSkin,f.brandPrint,[.422,.644,.4*side],[0,0,side],.162);
    for (const [x,y] of [[.374,.784],[.363,.486],[.323,.329]]) {
      panelPrint(wingSkin,f.brandWatermark,[x,y,.4*side],[0,0,side],.103);
    }
    const lower=backEdge.slice(8).map(p=>handed(p,side));
    tube(wing,f.black,lower,.0028,6);
    const topMount=assembly(name+" sinyal montaj braketi",[.26,.24,.32*side],1,"lighting");
    const posts:Point[]=[[.369,.897,.155],[.514,.797,.125],[.598,.655,.085]];
    for(const p of posts) {
      const a=handed(p,side),b:Point=[a[0]-.025,a[1]-.004,a[2]-.012*side];
      rod(topMount,f.black,a,b,.007,.009);
    }
    for(const [i,y] of [[2,.911],[7,.653]]) {
      const x=shieldCenter[i][0]-.011;
      fixing(assembly,f,name+" ön panel vidası",[x,y,.055*side],[1,.3,0],[.57,i===2?.35:.11,.21*side]);
    }
    makeSideLamp(inSystem(assembly, "lighting"),f,side);
  }

  const inner=assembly("Ön iç torpido paneli",[.065,.105,-.30],0);
  const rearRows=backEdge.map(([x,y,z],i)=>{
    const depth=-.047-.018*Math.sin(Math.PI*i/(backEdge.length-1));
    return [-1,-.94,-.76,-.47,-.1,0,.1,.47,.76,.94,1].map(t=>
      [x+depth*(1-Math.abs(t))**1.6,y+.006*(1-t*t),z*t] as Point);
  });
  moulding(inner,rearRows,[-1,0,0],f.black,f.satin,.003);
  const pocket=assembly("Ön eşya gözü",[.12,.22,-.42],1);
  const edge:Point[]=[[.268,.808,.051],[.274,.802,.13],[.282,.784,.158],
    [.277,.682,.153],[.272,.651,.119],[.267,.656,.057],[.262,.681,.035]];
  mesh(pocket,cover(edge,[.266,.725,.088],[-1,0,0],.02),f.satin);
  tube(pocket,f.black,[[.247,.8,.044],[.241,.808,.078],[.248,.805,.123],[.268,.788,.153]],.006);
  const cap=assembly("Ön yakıt dolum kapağı",[.09,.17,.30],1);
  const plate=oval(cap,f.satin,[.271,.778,-.1],[.018,.052,.039]);plate.rotation.z=-.27;
  const lid=oval(cap,f.darkAlloy,[.255,.781,-.1],[.012,.035,.027]);lid.rotation.z=-.27;
  const ignition=assembly("Kontak kilidi göbeği",[.195,.31,-.35],1,"electrical");
  rod(ignition,f.darkAlloy,[.277,.859,-.116],[.255,.861,-.116],.018,.018,24);
  rod(ignition,f.alloy,[.256,.861,-.116],[.251,.861,-.116],.011,.011,20);
  tube(ignition,f.black,[[.249,.866,-.119],[.249,.857,-.112]],.0015,5);
  const brace=assembly("Ön burun alt bağlantısı",[.32,-.025,.12],1);
  const lowerEdge:Point[]=[
    handed(cheekEdge[8],-1),handed(mix(cheekEdge[8],shieldEdge[8],.5),-1),handed(shieldEdge[8],-1),
    shieldCenter[8],shieldEdge[8],mix(cheekEdge[8],shieldEdge[8],.5),cheekEdge[8],
  ];
  const lipRows=[lowerEdge,lowerEdge.map(([x,y,z]):Point=>[x-.002,y-.003,z]),
    lowerEdge.map(([x,y,z]):Point=>[x-.009,y-.006,z*.974])];
  moulding(brace,lipRows,[1,-.2,0],f.satin,f.black,.002);
  const liner=assembly("Ön tekerlek davlumbazı",[.13,-.08,-.32],0);
  const archRows=Array.from({length:12},(_,i)=>{
    const angle=(111+i*6.6)*Math.PI/180;
    // The high nose of the liner sits between the mudguard's sidewalls.
    // Its lower trailing end widens into the floorboard enclosure.
    const halfWidth=.052+.096*T.MathUtils.smoothstep(i/11,.42,.93);
    return [-1,-.92,-.7,-.33,0,.33,.7,.92,1].map(t=>{
      const radius=.278+.02*(1-t*t);
      return [.6375+Math.cos(angle)*radius,.2334+Math.sin(angle)*radius,halfWidth*t] as Point;
    });
  });
  moulding(liner,archRows,[1,-.2,0],f.black,f.satin,.0025);
  buildFender(assembly,f);
}

// Faceted reflector inserts are real little triangular trays beneath the clear lens.
// Alternating facet normals break the reflection the way a moulded multi-facet optic does.
function reflector(group:T.Group,f:Finishes, rows:Point[][]) {
  const geometry=new T.BufferGeometry(),positions:number[]=[],uv:number[]=[];
  const curves=rows[0].map((_,j)=>new T.CatmullRomCurve3(rows.map(row=>v(row[j])),false,"catmullrom",.32));
  for(let i=0;i<10;i++)for(let j=0;j<4;j++){
    const t0=i/10,t1=(i+1)/10,l=j/4,r=(j+1)/4;
    const corner=(t:number,s:number)=>curves[0].getPoint(t).lerp(curves[1].getPoint(t),s);
    const a=corner(t0,l),b=corner(t0,r),c=corner(t1,r),d=corner(t1,l);
    const mid=a.clone().add(b).add(c).add(d).multiplyScalar(.25);
    mid.x-=.0009+.00035*((i*3+j)%4);
    for(const pair of [[a,b],[b,c],[c,d],[d,a]]) {
      for(const p of [pair[0],pair[1],mid])positions.push(p.x,p.y,p.z);
      uv.push(t0,l,t0,r,t1,(l+r)/2);
    }
  }
  geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geometry.computeVertexNormals();mesh(group,geometry,f.chrome);
}

function makeSideLamp(assembly:AssemblyFactory,f:Finishes,s:number) {
  const name=s===1?"Sağ":"Sol";
  const bands=(start:number,last:number,from:number,to:number,standOff:number)=>shieldEdge.slice(start,last+1).map((p,n)=>{
    const other=cheekEdge[start+n];
    return [from,(from+to)/2,to].map((t,i)=>{
      const q=mix(p,other,t);q[0]+=standOff+(i===1?.0025:0);return handed(q,s);
    });
  });
  const cradle=assembly(name+" ön sinyal yuvası",[.34,.16,.43*s],1);
  moulding(cradle,bands(1,8,-.025,1.025,-.005),[1,0,s*.5],f.black,f.black,.012);
  const reflectorPart=assembly(name+" sinyal reflektörü",[.42,.246,.55*s],1);
  const reflectorRows=bands(2,6,.045,.955,.001).map(row=>[row[0],row.at(-1)!]);
  reflector(reflectorPart,f,reflectorRows);
  // The rectified reference maps the upper broad edge to v=1 and the small
  // lower end to v=0. Across each station u runs from the centre to the wing.
  if(f.indicatorOptics?.map) {
    const face=moulding(reflectorPart,bands(2,6,.038,.962,.0038),[.7,0,s*.7],f.indicatorOptics,f.darkAlloy,.0008);
    const uv=face.geometry.getAttribute("uv");
    for(let i=0;i<uv.count;i++){
      const length=uv.getX(i),across=uv.getY(i);
      uv.setXY(i,across,1-length);
    }
    uv.needsUpdate=true;
  }
  const clear=assembly(name+" şeffaf sinyal camı",[.53,.31,.605*s],0);
  moulding(clear,bands(2,6,.012,.988,.009),[1,0,s*.5],f.lens,f.lens,.0017);
  const running=assembly(name+" gündüz farı ışık kılavuzu",[.485,.315,.495*s],1);
  const line=bands(2,6,.67,.88,.006).map(row=>row[0]);
  tube(running,f.whiteLed,line,.0035,8);
  const bright=assembly(name+" sinyal alt krom çerçevesi",[.36,.045,.56*s],0);
  const darkChrome=f.chrome.clone();
  darkChrome.color.set(0x62676b);darkChrome.roughness=.20;
  moulding(bright,bands(6,8,.025,.975,.004),[.7,0,s*.7],darkChrome,f.black);
  const trimRail=bands(6,8,.018,.98,.007);
  for(const k of [0,2])tube(bright,f.chrome,trimRail.map(row=>row[k]),.0015,6);
  const top=assembly(name+" sinyal üst boyalı çerçevesi",[.36,.365,.41*s],0);
  moulding(top,bands(0,2,.012,.988,.001),[1,0,s*.3],f.paint,f.black);
  const lamp=assembly(name+" ön sinyal ampulü",[.4,.27,.365*s],1);
  const p=mix(shieldEdge[4],cheekEdge[4],.65);p[0]+=.005;
  oval(lamp,f.amber,handed(p,s),[.005,.008,.006]);
  const lead=assembly(name+" sinyal kablosu",[.23,.26,.26*s],1);
  wiring(lead,f,[[.474,.808,.152*s],[.432,.808,.14*s],[.362,.851,.115*s],[.308,.897,.071*s]]);
}

function buildFender(assembly:AssemblyFactory,f:Finishes) {
  const fender=assembly("Ön tekerlek çamurluğu",[.50,.13,-.235],0);
  const stations=[
    [.387,.414,.368,.043],[.413,.47,.399,.067],[.458,.535,.433,.082],
    [.508,.579,.449,.09],[.558,.597,.44,.093],[.618,.59,.433,.096],
    [.679,.573,.437,.093],[.74,.546,.444,.087],[.805,.511,.444,.079],
    [.854,.468,.432,.067],[.881,.436,.425,.044],[.886,.429,.426,.023],
  ];
  const rows=stations.map(([x,high,low,w])=>{
    const h=high-low;
    return [[x,low,-w],[x,low+h*.28,-w*.98],[x,low+h*.64,-w*.87],[x,low+h*.89,-w*.59],
      [x,high,-w*.2],[x,high+.0015,0],[x,high,w*.2],[x,low+h*.89,w*.59],
      [x,low+h*.64,w*.87],[x,low+h*.28,w*.98],[x,low,w]] as Point[];
  });
  const skin=moulding(fender,rows,[0,1,0],f.paint,f.black,.0038);
  panelPrint(skin,f.brandWatermark,[.98,.711,0],[.64,.77,0],.126);
  for(const s of [-1,1]){
    panelPrint(skin,f.brandPrint,[.611,.498,.25*s],[0,0,s],.128);
    panelPrint(skin,f.brandWatermark,[.746,.479,.25*s],[0,0,s],.079);
    const stay=assembly((s===1?"Sağ":"Sol")+" çamurluk mesnedi",[.37,.085,.23*s],1);
    tube(stay,f.darkAlloy,[[.525,.484,.078*s],[.543,.457,.074*s],[.55,.427,.068*s]],.006);
    fixing(assembly,f,"Çamurluk montaj cıvatası",[.539,.455,.079*s],[0,0,s],[.48,.104,.31*s],.0047);
  }
}

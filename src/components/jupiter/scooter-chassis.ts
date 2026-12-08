import * as T from "three";
import { loft, mesh, oval, rod, sidePatch, sidePoint, tube, type Finishes, type Point } from "./surfaces";
import { along, bolt, coil, opening, plate, ring, roundedPlate, transverse, turned, type MakeAssembly } from "./mechanical-shapes";
import { buildEngine } from "./engine";
import { buildTransmission } from "./transmission";

function frameAndStands(assembly:MakeAssembly,f:Finishes) {
  const frame=assembly("Kaynaklı şasi ve motor askıları",[0,.01,0],1);
  for(const side of [-1,1]) {
    const lower:Point[]=[[.30,.859,.042],[.34,.637,.067],[.291,.382,.094],[.222,.241,.135],[.098,.216,.151],[-.142,.218,.149],[-.275,.303,.139],[-.375,.415,.121],[-.46,.455,.115]];
    tube(frame,f.darkAlloy,lower.map(([x,y,z])=>[x,y,z*side]),.017,10);
    const top:Point[]=[[-.223,.262,.124],[-.258,.412,.126],[-.287,.584,.147],[-.389,.654,.158],[-.596,.710,.15],[-.786,.736,.106]];
    tube(frame,f.darkAlloy,top.map(([x,y,z])=>[x,y,z*side]),.015,10);
    tube(frame,f.darkAlloy,[[-.42,.419,.113*side],[-.53,.527,.125*side],[-.665,.681,.139*side]],.012);
    const lug=new T.Shape();lug.moveTo(-.036,.017);lug.lineTo(.021,.017);lug.lineTo(.025,-.013);
    lug.quadraticCurveTo(.014,-.037,-.003,-.021);lug.closePath();
    opening(lug,.010,-.012,.006);
    plate(frame,f.darkAlloy,[-.325,.394,side*.099],transverse,lug,.005);
  }
  for(const [x,y,w] of [[-.75,.73,.106],[-.431,.648,.143],[-.232,.267,.13],[.12,.217,.15]]){
    rod(frame,f.darkAlloy,[x,y,-w],[x,y,w],.014);
    for(const side of [-1,1])ring(frame,f.darkAlloy,[x,y,side*(w-.011)],transverse,.0131,.015,.006);
  }
  rod(frame,f.darkAlloy,[.342,.594,0],[.253,.957,0],.034,.03,20);
  const swing=assembly("Motor askı bağlantı salıncağı",[-.06,.005,.18],2);
  for(const side of [-1,1]){
    tube(swing,f.satin,[[-.318,.382,.097*side],[-.321,.359,.10*side],[-.349,.361,.073*side]],.009);
    ring(swing,f.alloy,[-.318,.382,.097*side],transverse,.005,.011,.014);
  }
  rod(swing,f.darkAlloy,[-.349,.361,-.079],[-.349,.361,.079],.009);
  const pivot=assembly("Motor askısı pivot mili",[-.055,.08,.40],3);
  bolt(pivot,f,[-.318,.382,.105],transverse,.008,.207);
  const stand=assembly("Katlanır orta sehpa",[-.075,-.13,.24],1);
  for(const side of [-1,1]){
    tube(stand,f.black,[[-.284,.242,.08*side],[-.34,.199,.103*side],[-.405,.18,.109*side],[-.466,.183,.108*side]],.009);
    rod(stand,f.darkAlloy,[-.473,.181,.09*side],[-.472,.182,.122*side],.010,.008);
  }
  rod(stand,f.darkAlloy,[-.332,.211,-.094],[-.332,.211,.094],.008);
  const sidestand=assembly("Yan sehpa ve basma pabucu",[-.14,-.08,-.25],1);
  tube(sidestand,f.black,[[-.205,.241,-.149],[-.261,.203,-.168],[-.352,.182,-.176]],.008);
  oval(sidestand,f.satin,[-.355,.183,-.177],[.022,.006,.01]);
  const spring=assembly("Yan sehpa gergi yayı",[-.16,-.145,-.32],3);
  coil(spring,f.rotor,[-.229,.216,-.151],[-.290,.194,-.164],.0047,.00105,11);
}

function fuelAndWiring(assembly:MakeAssembly,f:Finishes) {
  const tank=assembly("Taban altı yakıt deposu",[.02,-.09,-.37],1);
  mesh(tank,loft("x",[[-.207,.225,.253,.07],[-.176,.20,.271,.126],[-.045,.183,.272,.14],
    [.114,.18,.27,.14],[.206,.193,.268,.128],[.24,.224,.258,.087]],.52),f.darkAlloy);
  const seam:Point[]=[[-.195,.232,-.088],[-.147,.231,-.138],[.105,.228,-.145],[.209,.232,-.127],[.238,.240,-.069],[.238,.240,.069],[.209,.232,.127],[.105,.228,.145],[-.147,.231,.138],[-.195,.232,.088]];
  tube(tank,f.alloy,seam,.0026,5,true);
  const filler=assembly("Yakıt dolum borusu",[.12,.065,-.40],1);
  tube(filler,f.black,[[.151,.264,-.076],[.224,.307,-.088],[.269,.433,-.108],[.304,.577,-.116],[.297,.723,-.115]],.014);
  ring(filler,f.alloy,[.297,.725,-.115],[0,1,0],.012,.019,.008);
  const pump=assembly("Depo içi elektrikli yakıt pompası",[.052,.10,-.48],2);
  ring(pump,f.satin,[-.025,.269,0],[0,1,0],.009,.042,.007,32);
  rod(pump,f.alloy,[-.031,.220,-.005],[-.031,.267,-.005],.014,.014,20);
  const sock=oval(pump,f.white,[-.052,.215,-.004],[.037,.006,.017]); sock.rotation.y=.2;
  const sender=assembly("Yakıt seviye şamandırası",[.08,.20,-.49],2);
  tube(sender,f.alloy,[[-.018,.248,.015],[-.048,.246,.019],[-.079,.225,.039],[-.104,.220,.041]],.0015);
  oval(sender,f.black,[-.107,.22,.042],[.018,.011,.012]);
  const hose=assembly("Pompa ve enjektör besleme hortumu",[-.01,.14,-.24],1);
  tube(hose,f.rubber,[[-.02,.277,0],[-.16,.287,.027],[-.24,.334,.06],[-.274,.397,.056],[-.260,.426,.012]],.004);
  const battery=assembly("Akü gövdesi ve kutup başları",[.09,.12,.34],1);
  plate(battery,f.satin,[.375,.538,-.035],transverse,roundedPlate(.074,.101,.008),.081,.002);
  for(const s of [-1,1]){
    rod(battery,f.alloy,[.38,.586,s*.025],[.38,.595,s*.025],.005,.005,8);
    ring(battery,s<0?f.black:f.red,[.38,.593,s*.025],[0,1,0],.0022,.007,.004);
  }
  const strap=assembly("Akü sabitleme kayışı",[.10,.13,.45],3);
  tube(strap,f.rubber,[[.345,.502,.041],[.343,.57,.046],[.352,.594,.038],[.352,.594,-.032],[.344,.568,-.04],[.346,.509,-.037]],.005);
  const harness=assembly("Ana kablo demeti ve soketleri",[.03,.20,.28],1);
  tube(harness,f.black,[[.264,.964,.023],[.315,.8,.024],[.356,.555,.054],[.301,.376,.11],[.184,.27,.143],[-.12,.265,.147],[-.286,.347,.127],[-.369,.48,.124],[-.61,.667,.14],[-.814,.631,.106]],.0049);
  tube(harness,f.black,[[-.291,.348,.125],[-.313,.41,.101],[-.346,.429,.084]],.003);
  for(const [x,y,z] of [[.35,.566,.045],[-.293,.349,.123],[-.809,.629,.105]]){
    const connector=mesh(harness,new T.BoxGeometry(.014,.009,.010),f.satin);
    connector.position.set(x,y,z);
    rod(harness,f.white,[x-.003,y+.005,z-.004],[x+.004,y+.005,z-.004],.0018,.0018,5);
  }
  const ecu=assembly("Elektronik motor kontrol ünitesi",[.19,.19,.43],1);
  plate(ecu,f.darkAlloy,[.33,.576,.075],transverse,roundedPlate(.057,.038,.004),.012);
  for(let i=0;i<4;i++)rod(ecu,f.alloy,[.31+i*.009,.565,.089],[.31+i*.009,.587,.089],.0021,.0021,6);
  const coilPack=assembly("Ateşleme bobini ve montaj kulağı",[.015,.30,.28],2);
  rod(coilPack,f.satin,[-.342,.424,.071],[-.342,.424,.107],.0125,.0125,16);
  ring(coilPack,f.rotor,[-.340,.44,.076],transverse,.0026,.006,.004);
}

function frontFork(assembly:MakeAssembly,f:Finishes) {
  const bridge=assembly("Alt maşa köprüsü ve direksiyon mili",[.13,.16,.05],1);
  rod(bridge,f.darkAlloy,[.461,.567,0],[.253,.969,0],.021,.016,22);
  rod(bridge,f.alloy,[.462,.565,-.073],[.462,.565,.073],.020,.020,16);
  for(const [i,s] of [-1,1].entries()){
    const side=i?"Sağ":"Sol", z=.064*s, axis:Point=[-.42,.908,0];
    const base:Point=[.6375,.2334,z], sleeve=along(base,axis,.014);
    const lower=assembly(`${side} ön maşa alt kovanı`,[.13+i*.05,.025,s*.20],1);
    turned(lower,f.darkAlloy,sleeve,axis,[[.008,-.014],[.014,-.010],[.019,.010],[.021,.155],[.021,.193],[.017,.203],[.013,.203],[.013,.013],[.008,.005],[.008,-.014]],26);
    ring(lower,f.alloy,base,transverse,.0076,.0164,.023);
    const upper=assembly(`${side} ön maşa iç borusu`,[.11+i*.045,.22,s*.24],2);
    const p=along(base,axis,.158);
    ring(upper,f.chrome,along(p,axis,.131),axis,.009,.012,.262);
    const dust=assembly(`${side} maşa toz keçesi`,[.17+i*.04,.13,s*.33],3);
    ring(dust,f.rubber,along(base,axis,.215),axis,.0121,.0225,.013);
    const spring=assembly(`${side} maşa iç yayı`,[.19+i*.05,.29,s*.34],3);
    coil(spring,f.rotor,along(base,axis,.063),along(base,axis,.364),.0085,.0019,15);
    const rodGroup=assembly(`${side} maşa sönümleme çubuğu`,[.24+i*.04,.20,s*.47],2);
    rod(rodGroup,f.chrome,along(base,axis,.025),along(base,axis,.241),.0038);
    ring(rodGroup,f.alloy,along(base,axis,.048),axis,.0035,.0085,.009);
    const top=assembly(`${side} maşa üst tapası`,[.105+i*.06,.32,s*.24],3);
    ring(top,f.alloy,along(base,axis,.426),axis,.002,.0118,.009,6);
    const marker=assembly(`${side} maşa yan reflektörü`,[.23+i*.035,.06,s*.29],1);
    const orange=roundedPlate(.025,.069,.005);
    const reflect=plate(marker,f.amber,[.583,.358,z+s*.020],transverse,orange,.003);
    reflect.rotation.z=.43;
    const bezel=plate(marker,f.black,[.583,.358,z+s*.019],transverse,roundedPlate(.029,.075,.006),.003);
    bezel.rotation.z=.43;
  }
  for(const [i,start] of [[0,.68],[1,.89]]){
    const bearing=assembly(i?"Üst furş rulmanı":"Alt furş rulmanı",[.035,.18+i*.08,-.16],3);
    const p:Point=[.343-(start-.60)*.245,start,0];
    ring(bearing,f.alloy,p,[-.245,1,0],.017,.027,.009);
  }
}

function rearShock(assembly:MakeAssembly,f:Finishes) {
  const a:Point=[-.644,.281,-.110],b:Point=[-.521,.607,-.110];
  const axis:Point=[b[0]-a[0],b[1]-a[1],0];
  const body=assembly("Arka amortisör silindiri",[-.23,.12,-.105],2);
  turned(body,f.darkAlloy,a,axis,[[.008,.001],[.015,.007],[.019,.02],[.018,.14],[.020,.148],[.014,.155],[.009,.155],[.009,.001]],28);
  ring(body,f.darkAlloy,a,transverse,.005,.015,.029);
  const piston=assembly("Arka amortisör piston mili",[-.20,.245,-.165],2);
  rod(piston,f.chrome,along(a,axis,.093),along(a,axis,.32),.0075);
  ring(piston,f.darkAlloy,b,transverse,.006,.017,.032);
  const spring=assembly("Arka amortisör helezon yayı",[-.34,.19,-.225],2);
  coil(spring,f.black,along(a,axis,.042),along(a,axis,.318),.022,.0046,10);
  const adjust=assembly("Amortisör yay ön yük bileziği",[-.36,.087,-.19],3);
  ring(adjust,f.alloy,along(a,axis,.04),axis,.014,.026,.016,12);
  for(const [i,p] of [a,b].entries()){
    const screw=assembly(`Arka amortisör ${i?"üst":"alt"} bağlantı cıvatası`,[-.24,.10+i*.15,-.30],3);
    bolt(screw,f,[p[0],p[1],-.135],[0,0,-1],.008,.043);
  }
}

function perforatedCore(group:T.Group, f:Finishes) {
  const start=new T.Vector3(-.465,.232,.111), axis=new T.Vector3(-.97,.23,0).normalize();
  const u=new T.Vector3(0,0,1), w=axis.clone().cross(u), rows=14, columns=8;
  const vertices:number[]=[],indices:number[]=[];
  const angularStep=Math.PI*2/columns, pitch=.292/rows, radius=.0175, hole=.0030;
  function add(s:number,a:number,r:number){
    const p=start.clone().addScaledVector(axis,s).addScaledVector(u,r*Math.cos(a)).addScaledVector(w,r*Math.sin(a));
    vertices.push(p.x,p.y,p.z);
  }
  for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
    const angle=(col+.5)*angularStep, s=(row+.5)*pitch, base=vertices.length/3;
    for(let i=0;i<8;i++){
      const phase=Math.PI*i/4, c=Math.cos(phase), d=Math.sin(phase), border=Math.max(Math.abs(c),Math.abs(d));
      add(s+.5*pitch*c/border,angle+.5*angularStep*d/border,radius);
      add(s+hole*c,angle+hole*d/radius,radius);
      add(s+hole*c,angle+hole*d/radius,radius-.0012);
    }
    for(let i=0;i<8;i++){
      const a=base+3*i,b=base+3*((i+1)%8);
      indices.push(a,b,a+1,b,b+1,a+1,a+1,b+1,a+2,b+1,b+2,a+2);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();mesh(group,geometry,f.rotor);
}

function exhaustAndMudguard(assembly:MakeAssembly,f:Finishes) {
  const pipe=assembly("Egzoz dirseği ve giriş borusu",[-.04,-.18,.28],2);
  tube(pipe,f.darkAlloy,[[-.202,.321,.015],[-.190,.265,.047],[-.224,.211,.072],[-.318,.190,.087],[-.406,.193,.098],[-.51,.237,.107]],.0155,12);
  ring(pipe,f.rotor,[-.202,.322,.015],[-.25,.92,-.25],.012,.024,.006);
  const canGroup=assembly("Egzoz susturucusu gövdesi",[-.23,-.045,.32],1);
  const can=mesh(canGroup,loft("x",[
    [-.817,.258,.312,.029],[-.789,.237,.354,.054],[-.726,.222,.366,.064],[-.613,.21,.354,.065],
    [-.541,.204,.322,.063],[-.465,.199,.282,.050],[-.403,.191,.234,.028],
  ],.69),f.satin);
  can.position.z=.112;
  const cap=assembly("Susturucu arka kapağı ve çıkış ağzı",[-.36,-.03,.37],2);
  turned(cap,f.darkAlloy,[-.803,.286,.113],[-1,.10,0],[[.015,-.010],[.026,-.009],[.03,.005],[.026,.017],[.017,.017],[.016,.012],[.015,-.01]]);
  const silencer=assembly("Delikli susturucu iç borusu",[-.40,-.16,.30],2);
  perforatedCore(silencer,f);
  const shield=assembly("Krom egzoz ısı kalkanı",[-.25,.030,.50],1);
  const outline:[number,number][]=[[-.782,.328],[-.764,.333],[-.692,.334],[-.609,.325],[-.553,.300],[-.531,.280],[-.593,.292],[-.646,.275],[-.701,.278],[-.764,.291]];
  mesh(shield,sidePatch(can,outline,.0052),f.chrome);
  const pressed:[number,number][]=[[-.742,.319],[-.697,.320],[-.631,.310],[-.584,.294],[-.598,.294],[-.650,.304],[-.71,.310]];
  mesh(shield,sidePatch(can,pressed,.002),f.alloy).position.z=.005;
  for(const [i,[x,y]] of [[-.749,.306],[-.656,.293]].entries()){
    const screw=assembly(`Isı kalkanı vidası ${i+1}`,[-.29-i*.025,.03,.61],3);
    const seat=sidePoint(can,x,y,.0055);
    bolt(screw,f,seat,transverse,.005,.014);
  }
  const mudguard=assembly("Arka çamurluk ve plaka desteği",[-.22,.10,.04],0);
  mesh(mudguard,loft("y",[[.335,-.919,-.901,.040],[.361,-.905,-.878,.055],[.403,-.875,-.848,.060],
    [.488,-.838,-.785,.079],[.534,-.814,-.737,.099],[.566,-.760,-.633,.090]],.52),f.black);
}

export function buildChassis(assembly:MakeAssembly,f:Finishes) {
  frameAndStands(assembly,f);
  fuelAndWiring(assembly,f);
  frontFork(assembly,f);
  rearShock(assembly,f);
  exhaustAndMudguard(assembly,f);
  // Clear the body silhouette at full opening. The power unit and transmission then
  // occupy separate rows, within which individual pieces retain their axial order.
  function explodedRow(dx:number,dy:number,dz:number): MakeAssembly {
    return (name,offset,stage) => assembly(name,[offset[0]+dx,offset[1]+dy,offset[2]+dz],stage);
  }
  buildEngine(explodedRow(.22,-.43,.09),f);
  buildTransmission(explodedRow(-.50,-.34,.12),f);
}

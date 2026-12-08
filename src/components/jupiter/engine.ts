import * as T from "three";
import { material, mesh, rod, tube, type Finishes, type Point } from "./surfaces";
import { along, bolt, coil, opening, plate, ring, roundedPlate, transverse, turned, wheelBearing, type MakeAssembly } from "./mechanical-shapes";

export const crankCenter: Point = [-.352, .299, 0];
const boreAxis: Point = [.968, .251, 0];
const cylinderPoint = (s: number) => along(crankCenter, boreAxis, s);

function caseOutline() {
  const shape = new T.Shape();
  shape.moveTo(-.075, -.026);
  shape.bezierCurveTo(-.091, .004, -.062, .047, -.038, .05);
  shape.lineTo(-.035, .073); shape.lineTo(-.012, .079); shape.lineTo(.002, .063);
  shape.bezierCurveTo(.022, .061, .044, .065, .056, .058);
  shape.lineTo(.072, -.005); shape.lineTo(.051, -.037);
  shape.bezierCurveTo(.034, -.059, -.02, -.074, -.051, -.061);
  shape.quadraticCurveTo(-.076, -.057, -.075, -.026);
  return shape;
}

function fourStudHoles(shape: T.Shape) {
  for (const x of [-.035, .035]) for (const y of [-.032, .032]) opening(shape, x, y, .0034);
}

function finSection(size: number) {
  const face = roundedPlate(size, size * .92, size * .18);
  opening(face, 0, 0, .0265);
  fourStudHoles(face);
  return face;
}

function cylinderAndPiston(assembly: MakeAssembly, f: Finishes) {
  const barrel = assembly("Soğutma kanatlı silindir", [.28, -.12, -.28], 2);
  turned(barrel, f.alloy, cylinderPoint(.064), boreAxis,
    [[.0263,-.012],[.031,-.012],[.034,.006],[.038,.008],[.037,.08],[.0263,.08],[.0263,-.012]]);
  for (let i = 0; i < 7; i++) {
    plate(barrel, f.alloy, cylinderPoint(.071 + i * .0102), boreAxis, finSection(.105 - i * .0013), .0031);
  }
  const sleeve = assembly("Silindir gömleği", [.29, -.27, -.09], 3);
  ring(sleeve, f.rotor, cylinderPoint(.099), boreAxis, .025, .0264, .089);
  const gasket = assembly("Silindir kapak contası", [.39, -.16, -.32], 3);
  plate(gasket, f.darkAlloy, cylinderPoint(.145), boreAxis, finSection(.094), .0011, 0);
  const head = assembly("Yanma odası ve silindir kapağı", [.44, -.065, -.21], 2);
  const casting = roundedPlate(.096, .092, .017);
  fourStudHoles(casting); opening(casting, 0, 0, .023);
  plate(head, f.alloy, cylinderPoint(.147), boreAxis, casting, .027, .002);
  for (let i=0; i<3; i++) plate(head, f.alloy, cylinderPoint(.15 + .008*i), boreAxis, finSection(.105 - .003*i), .003);
  const rockerCover = assembly("Külbütör kapağı", [.48, .024, -.12], 1);
  const cutout = roundedPlate(.087, .076, .014);
  plate(rockerCover, f.satin, cylinderPoint(.187), boreAxis, cutout, .015, .003);
  for (let i=0; i<3; i++) {
    const p = cylinderPoint(.201), dz = (i-1)*.016;
    rod(rockerCover,f.darkAlloy,[p[0]-.005,p[1]+.023,dz],[p[0]+.006,p[1]-.023,dz],.002,.002,8);
  }
  const piston = assembly("Alüminyum piston", [.15, -.30, .15], 2);
  turned(piston, f.alloy, cylinderPoint(.108), boreAxis, [
    [.019,-.021],[.0244,-.021],[.0249,-.013],[.0249,.007],[.0235,.008],[.0235,.01],
    [.0249,.01],[.0249,.012],[.0235,.013],[.0235,.0145],[.0249,.0145],
    [.0249,.016],[.0235,.0168],[.0235,.018],[.0248,.018],[.0246,.021],[.02,.022],[.009,.020],[0,.020],
    [0,.014],[.018,.012],[.019,-.021],
  ],40);
  for (const [i,s] of [.009, .0136, .0175].entries()) {
    const component = assembly(["Yağ segmanı","İkinci kompresyon segmanı","Üst kompresyon segmanı"][i],
      [.20 + .048*i, -.39 - .014*i, .20], 3);
    const points = [[.0236,-.00066],[.02515,-.00066],[.02515,.00066],[.0236,.00066],[.0236,-.00066]];
    const geom = new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)), 40, .09, Math.PI*2-.16);
    const item = mesh(component,geom,f.rotor);
    item.position.set(...cylinderPoint(.108+s));
    item.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...boreAxis).normalize());
  }
  const pin = assembly("Piston pimi", [.13,-.30,.30],3);
  ring(pin,f.chrome,cylinderPoint(.106),transverse,.0046,.007,.044);
  for(const [i,sign] of [-1,1].entries()) {
    const lock=assembly(`Piston pimi ${i ? "sağ" : "sol"} segmanı`,[.11+i*.025,-.34,.38+i*.05],3);
    const p=cylinderPoint(.106);
    const item=mesh(lock,new T.TorusGeometry(.0072,.00067,5,24,Math.PI*1.82),f.darkAlloy);
    item.position.set(p[0],p[1],sign*.022);
  }
}

function crankAndValves(assembly: MakeAssembly, f: Finishes) {
  const [x,y] = crankCenter;
  for (const [i,side] of [-1,1].entries()) {
    const sideName=i ? "sağ" : "sol";
    const casting=assembly(`${sideName === "sağ" ? "Sağ" : "Sol"} karter dökümü`,
      i ? [-.11,.025,.40] : [-.10,-.14,-.37],2);
    const outline=caseOutline();
    opening(outline,0,0,.042); opening(outline,-.023,.065,.0065);
    plate(casting,f.alloy,[x,y,i ? .004 : -.043],transverse,outline,.039,.002);
    ring(casting,f.darkAlloy,[x,y,side*.039],transverse,.018,.045,.009);
    for(const [dx,dy] of [[-.049,-.038],[.043,-.021],[.022,.043],[-.049,.029]]) {
      const z=side*.042;
      rod(casting,f.alloy,[x+dx,y+dy,z],[x+dx*.67,y+dy*.67,z+side*.004],.004,.002,8);
    }
    const bearing=assembly(`Krank ${sideName} ana rulmanı`,[-.22,-.18,side*.46],3);
    wheelBearing(bearing,f,[x,y,side*.041],.0125,.021);
    const seal=assembly(`Krank ${sideName} yağ keçesi`,[-.23,-.24,side*.55],3);
    ring(seal,f.rubber,[x,y,side*.047],transverse,.012,.0204,.0045);
  }
  const crank=assembly("Krank mili ve karşı ağırlıklar",[-.10,-.20,.12],2);
  for(const side of [-1,1]) {
    const cheek=new T.Shape();
    cheek.moveTo(.024,.009); cheek.quadraticCurveTo(.016,.041,-.009,.039);
    cheek.bezierCurveTo(-.05,.029,-.051,-.022,-.02,-.036);
    cheek.bezierCurveTo(.008,-.045,.035,-.029,.024,.009);
    opening(cheek,-.016,-.008,.008);
    plate(crank,f.darkAlloy,[x,y,side>0?.008:-.022],transverse,cheek,.014,.0015);
    turned(crank,f.chrome,[x,y,0],transverse,[
      [.012,side*.019],[.016,side*.019],[.016,side*.029],[.0123,side*.031],[.0123,side*.055],
      [.010,side*.058],[.009,side*(side<0?.118:.083)],[0,side*(side<0?.12:.085)],[0,side*.021],
    ]);
  }
  const big=cylinderPoint(.020),small=cylinderPoint(.106);
  rod(crank,f.rotor,[big[0],big[1],-.013],[big[0],big[1],.013],.0095);
  const conrod=assembly("Biyel kolu",[-.015,-.31,.20],2);
  const beam=new T.Shape(), length=.086;
  beam.moveTo(-.015,.001); beam.bezierCurveTo(-.015,.019,.008,.021,.018,.008);
  beam.lineTo(length-.008,.0055); beam.absarc(length,0,.0102,Math.PI*.8,-Math.PI*.8,true);
  beam.lineTo(.018,-.008); beam.bezierCurveTo(.007,-.021,-.015,-.018,-.015,.001);
  opening(beam,0,0,.0097);opening(beam,length,0,.0069);
  const rodMesh=plate(conrod,f.alloy,[big[0],big[1],-.0058],transverse,beam,.0116);
  rodMesh.rotation.z=Math.atan2(small[1]-big[1],small[0]-big[0]);
  for(const [i,side] of [-1,1].entries()){
    const suffix=i?"Egzoz":"Emme";
    const seat:Point=[-.205,.333,side*.012];
    const axis:Point=[.88,.46,side*.15];
    const valve=assembly(`${suffix} subabı`,[.35+i*.11,.095,.31],2);
    turned(valve,f.rotor,seat,axis,[[0,-.002],[i?.010:.012,-.002],[i?.010:.012,.001],[.005,.004],[.0021,.007],[.0021,.041],[0,.041]]);
    const spring=assembly(`${suffix} subap yayı`,[.36+i*.12,.18,.25],3);
    coil(spring,f.darkAlloy,along(seat,axis,.011),along(seat,axis,.034),.0064,.0013,5);
    const retainer=assembly(`${suffix} yayı tablası`,[.38+i*.12,.22,.20],3);
    ring(retainer,f.rotor,along(seat,axis,.0345),axis,.0023,.008,.0026);
    const rocker=assembly(`${suffix} külbütör kolu`,[.43+i*.12,.25,.08],2);
    const pivot:Point=[-.179,.365,side*.014];
    ring(rocker,f.darkAlloy,pivot,transverse,.0035,.007,.008);
    rod(rocker,f.alloy,[pivot[0]-.010,pivot[1]-.002,pivot[2]],[pivot[0]+.016,pivot[1]+.005,pivot[2]],.0038,.0028,9);
  }
  const cam=assembly("Eksantrik mili", [.35,.11,.07],2);
  rod(cam,f.rotor,[-.185,.367,-.036],[-.185,.367,.036],.0064);
  for(const side of [-1,1]) {
    const lobe=new T.Shape();
    lobe.moveTo(-.008,-.003); lobe.bezierCurveTo(-.013,.012,-.005,.021,.001,.019);
    lobe.bezierCurveTo(.011,.013,.015,.000,.006,-.006);lobe.quadraticCurveTo(-.002,-.012,-.008,-.003);
    plate(cam,f.alloy,[-.185,.367,side*.012],transverse,lobe,.007);
  }
}

function auxiliaryDrive(assembly:MakeAssembly,f:Finishes) {
  const [x,y]=crankCenter;
  const copper=material(0x85451e,.66,.43);
  const stator=assembly("Şarj statörü ve bakır sargıları",[-.17,.065,.41],2,"electrical");
  ring(stator,f.darkAlloy,[x,y,.056],transverse,.015,.035,.011,32);
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5, direction:Point=[Math.cos(a),Math.sin(a),0];
    const point:Point=[x+.034*direction[0],y+.034*direction[1],.056];
    rod(stator,f.darkAlloy,point,along(point,direction,.010),.005,.0068,8);
    for(let j=0;j<4;j++)ring(stator,copper,along(point,direction,.002+j*.0016),direction,.003,.0066,.0012,12);
  }
  tube(stator,f.black,[[x-.023,y+.027,.06],[x-.041,y+.052,.064],[x-.087,y+.061,.055]],.0024);
  const rotor=assembly("Manyeto volanı",[-.16,-.07,.50],2,"electrical");
  turned(rotor,f.rotor,[x,y,.061],transverse,[
    [.047,-.013],[.053,-.013],[.054,.020],[.051,.026],[.021,.028],[.010,.023],
    [.010,.015],[.018,.016],[.020,.021],[.047,.021],[.047,-.013],
  ],48);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    const arc=new T.Shape();arc.absarc(0,0,.048,.045,.96,false);arc.absarc(0,0,.0455,.96,.045,true);arc.closePath();
    plate(rotor,f.darkAlloy,[x,y,.049],transverse,arc,.023,0).rotation.z=a;
  }
  const fan=assembly("Motor soğutma fanı",[-.20,-.03,.67],2);
  ring(fan,f.satin,[x,y,.095],transverse,.008,.046,.003,40);
  for(let i=0;i<13;i++){
    const blade=new T.Shape();blade.moveTo(.014,0);blade.quadraticCurveTo(.028,-.002,.047,.013);
    blade.lineTo(.047,.016);blade.quadraticCurveTo(.028,.002,.014,.002);blade.closePath();
    plate(fan,f.black,[x,y,.095],transverse,blade,.009,0).rotation.z=i*Math.PI*2/13;
  }
  const cowling=assembly("Soğutma fanı hava muhafazası",[-.20,.10,.77],1);
  ring(cowling,f.black,[x,y,.101],transverse,.047,.056,.025,40);
  for(let i=0;i<6;i++){
    const a=Math.PI*i/3;
    rod(cowling,f.satin,[x+.009*Math.cos(a),y+.009*Math.sin(a),.113],[x+.051*Math.cos(a+.12),y+.051*Math.sin(a+.12),.111],.0026,.0021,6);
  }
  ring(cowling,f.darkAlloy,[x,y,.113],transverse,.002,.009,.002,16);
  const pump=assembly("Motor yağ pompası",[-.29,-.18,.23],2);
  ring(pump,f.alloy,[x-.025,y-.037,.037],transverse,.004,.016,.012);
  const gear=assembly("Yağ pompası tahrik dişlisi",[-.32,-.23,.32],3);
  const teeth=new T.Shape();
  for(let i=0;i<18;i++)for(const [j,m] of [[0,.92],[.23,1],[.56,1],[.77,.92]]){
    const a=(i+j)*Math.PI/9;
    if(!i && j===0)teeth.moveTo(.016*m,0);else teeth.lineTo(.016*m*Math.cos(a),.016*m*Math.sin(a));
  }
  teeth.closePath();opening(teeth,0,0,.0033);
  plate(gear,f.satin,[x-.025,y-.037,.046],transverse,teeth,.005,0);
  for(const [i,[dx,dy]] of [[-.056,-.041],[-.057,.033],[-.024,.061],[.038,.048],[.050,-.026],[-.013,-.057]].entries()){
    const fastener=assembly(`Karter birleştirme cıvatası ${i+1}`,[-.10+dx*1.8,-.02+dy*2,.53],3);
    bolt(fastener,f,[x+dx,y+dy,.045],transverse,.0043,.085);
  }
}

function intakeAndIgnition(assembly: MakeAssembly, f: Finishes) {
  const airbox=assembly("Hava filtresi kutusu",[-.24,.20,-.26],1);
  const form=roundedPlate(.212,.093,.022);
  plate(airbox,f.satin,[-.485,.373,-.104],transverse,form,.045,.003);
  tube(airbox,f.black,[[-.566,.40,-.083],[-.592,.429,-.088],[-.628,.444,-.088]],.014);
  const lid=assembly("Hava filtresi kutu kapağı",[-.30,.21,-.41],1);
  plate(lid,f.black,[-.485,.373,-.112],transverse,roundedPlate(.211,.093,.021),.008,.002);
  for(let i=0;i<4;i++)rod(lid,f.satin,[-.55,.353+i*.011,-.115],[-.446,.361+i*.011,-.115],.0025,.0016,8);
  const filter=assembly("Kâğıt hava filtresi elemanı",[-.30,.31,-.33],2);
  plate(filter,f.rubber,[-.485,.373,-.098],transverse,roundedPlate(.172,.068,.009),.004);
  const paper=material(0xb89357,.03,.79);
  for(let i=0;i<19;i++) {
    const x=-.563+.0087*i;
    const item=mesh(filter,new T.BoxGeometry(.006,.054,.009),paper);
    item.position.set(x,.373,-.098);item.rotation.y=.23;
  }
  const duct=assembly("Hava kutusu bağlantı körüğü",[-.13,.25,-.27],1);
  tube(duct,f.rubber,[[-.388,.391,-.081],[-.359,.406,-.063],[-.339,.416,-.043],[-.307,.419,-.019]],.016);
  for(let i=0;i<5;i++)ring(duct,f.black,[-.356+i*.006,.408+i*.0017,-.061+i*.004], [.8,.22,.56],.0153,.0183,.0024);
  const throttle=assembly("Gaz kelebeği gövdesi",[.035,.27,-.20],2);
  const axis:Point=[.91,-.10,.39], inlet:Point=[-.301,.419,-.014];
  ring(throttle,f.alloy,inlet,axis,.0124,.019,.037);
  rod(throttle,f.darkAlloy,[-.302,.402,-.013],[-.302,.437,-.013],.002);
  const butterfly=turned(throttle,f.rotor,inlet,axis,[[0,0],[.012,0],[.012,.0007],[0,.0007]]);
  butterfly.rotateX(.43);
  const manifold=assembly("Emme manifoldu",[.15,.16,-.20],2);
  tube(manifold,f.rubber,[[-.282,.417,-.007],[-.26,.415,-.001],[-.239,.393,.001],[-.216,.38,0]],.014);
  const injector=assembly("Yakıt enjektörü ve soketi",[.18,.30,.025],2);
  const nozzle:Point=[-.25,.403,0], up:Point=[-.24,.91,.29];
  turned(injector,f.alloy,nozzle,up,[[.002,0],[.004,.002],[.004,.015],[.006,.017],[.006,.027],[.004,.029]]);
  turned(injector,f.satin,nozzle,up,[[.005,.015],[.008,.016],[.008,.03],[.005,.032]]);
  const plug=assembly("Seramik izolatörlü buji",[.38,.15,.43],2,"electrical");
  const seat:Point=[-.19,.375,.023], tilt:Point=[.22,.69,.68];
  rod(plug,f.alloy,seat,along(seat,tilt,.013),.0051,.0051,16);
  rod(plug,f.rotor,along(seat,tilt,.012),along(seat,tilt,.018),.0075,.0075,6);
  turned(plug,f.white,seat,tilt,[[.003,.018],[.005,.018],[.005,.023],[.0037,.024],[.0045,.025],[.0037,.026],[.0045,.027],[.0037,.028],[.0045,.029],[.0034,.031],[.0027,.036]]);
  rod(plug,f.alloy,along(seat,tilt,.035),along(seat,tilt,.04),.0024);
  const lead=assembly("Buji başlığı ve yüksek gerilim kablosu",[.19,.31,.30],1,"electrical");
  tube(lead,f.rubber,[[-.181,.40,.047],[-.177,.416,.055],[-.184,.428,.059],[-.201,.434,.058]],.0064);
  tube(lead,f.black,[[-.20,.434,.058],[-.25,.456,.065],[-.321,.449,.075],[-.34,.429,.080]],.0031);
  const starter=assembly("Marş motoru",[-.12,.23,.17],2,"electrical");
  turned(starter,f.alloy,[-.395,.363,.018],transverse,[[0,-.038],[.014,-.038],[.022,-.027],[.022,.026],[.016,.034],[.007,.035],[0,.035]]);
  ring(starter,f.darkAlloy,[-.395,.363,.045],transverse,.005,.02,.009);
}

export function buildEngine(assembly: MakeAssembly, f: Finishes) {
  crankAndValves(assembly,f);
  cylinderAndPiston(assembly,f);
  intakeAndIgnition(assembly,f);
  auxiliaryDrive(assembly,f);
  for (const [i,z] of [-.030,.030].entries()) for(const [j,cross] of [-1,1].entries()){
    const number=i*2+j+1, x=.48+.035*i, y=-.25-.05*j;
    const stud=assembly(`Silindir saplaması ${number}`,[x,y,.02+z*3],3);
    const start=cylinderPoint(.054);
    const base:Point=[start[0]-.007*cross,start[1]+.029*cross,z];
    rod(stud,f.rotor,base,along(base,boreAxis,.134),.0026,.0026,10);
    const washer=assembly(`Silindir saplama pulu ${number}`,[x+.075,y+.021,.02+z*3],3);
    ring(washer,f.rotor,along(base,boreAxis,.126),boreAxis,.0027,.0051,.0011,18);
    const nut=assembly(`Silindir saplama somunu ${number}`,[x+.12,y+.034,.02+z*3],3);
    ring(nut,f.alloy,along(base,boreAxis,.1294),boreAxis,.0025,.0048,.0052,6);
  }
}

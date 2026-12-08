import * as T from "three";
import { batch, cover, createFinishes, facePoint, loft, mesh, oval, rod, sidePatch, skinPatch, storageWell, tube, v, type Point } from "./surfaces";
import { buildChassis, buildWheel } from "./running-gear";

// Original visual reconstruction of the Jupiter 125 Disc. Published dimensions and
// exterior references: https://www.tvsmotor.com/tvs-jupiter-125/disc
// Coordinates are in metres, with Y up and the front wheel on positive X.
export function createJupiterModel() {
  const root = new T.Group();
  root.name = "TVS Jupiter 125";
  const parts: Array<{object: T.Object3D; offset: T.Vector3}> = [];
  const f = createFinishes();
  function assembly(name: string, offset: Point) {
    const group = new T.Group();
    group.name = name;
    root.add(group);
    parts.push({object: group, offset: v(offset)});
    return group;
  }

  buildWheel(assembly, f, .6375, true);
  buildWheel(assembly, f, -.6375, false);
  buildChassis(assembly, f);

  const saddle = assembly("Çift kişilik sele", [-.05, .48, .01]);
  mesh(saddle, loft("x", [
    [-.835,.787,.805,.048],[-.811,.77,.825,.112],[-.73,.753,.831,.181],
    [-.57,.711,.819,.208],[-.425,.685,.797,.209],[-.30,.664,.779,.195],
    [-.16,.644,.765,.177],[-.063,.645,.765,.145],[.006,.659,.76,.09],[.035,.684,.725,.023],
  ], .61), f.leather);
  for (const side of [-1,1]) {
    const seam: Point[] = [[-.81,.798,.104],[-.719,.797,.182],[-.55,.764,.208],
      [-.405,.737,.205],[-.23,.704,.188],[-.095,.688,.157],[.012,.702,.072]];
    for (const p of seam) p[2] *= side;
    tube(saddle, f.black, seam, .0037);
    const path = new T.CatmullRomCurve3(seam.map(v));
    for (let i = 1; i < 46; i++) {
      const a=path.getPointAt(i/47), b=path.getPointAt((i+.48)/47);
      a.y += .004; b.y += .004; a.z+=side*.002; b.z+=side*.002;
      rod(saddle,f.seam,[a.x,a.y,a.z],[b.x,b.y,b.z],.00095,.00095,5);
    }
  }

  const box = assembly("Sele altı bagaj haznesi", [-.075, .19, -.06]);
  mesh(box, storageWell([
    [-.819,.723,.769,.051],[-.73,.554,.776,.165],[-.60,.505,.754,.189],
    [-.43,.465,.717,.179],[-.25,.397,.681,.163],[-.14,.335,.662,.139],
    [-.075,.308,.658,.124],[-.015,.391,.665,.098],[.022,.622,.67,.056],
  ]), f.satin);
  const underSeatLip: Point[] = [
    [-.795,.77,0],[-.73,.775,.158],[-.53,.741,.187],[-.30,.688,.166],
    [-.12,.663,.135],[-.012,.67,.085],[.011,.67,0],[-.012,.67,-.085],
    [-.12,.663,-.135],[-.30,.688,-.166],[-.53,.741,-.187],[-.73,.775,-.158],
  ];
  tube(box, f.black, underSeatLip, .009, 8, true);
  for (const [x,bottom,top,w] of [[-.62,.512,.761,.183],[-.52,.483,.738,.182],[-.42,.46,.713,.175]]) {
    const y = bottom+(top-bottom)*.185;
    tube(box,f.black,[[x,y+.014,-w*.69],[x,y+.003,-w*.37],[x,y,0],[x,y+.003,w*.37],[x,y+.014,w*.69]],.003,6);
  }
  const pedestal=assembly("Sele altı iç kaplama",[-.013,.09,-.255]);
  const pedestalShell=mesh(pedestal,loft("y",[
    [.294,-.153,-.061,.102],[.312,-.178,-.035,.122],[.394,-.236,-.021,.138],
    [.505,-.272,-.014,.146],[.608,-.302,.006,.153],[.656,-.316,.017,.148],
    [.675,-.314,-.01,.128],
  ],.69), f.black);
  const hatch:[number,number][]=[[.626,-.052],[.634,0],[.627,.052],[.596,.061],
    [.474,.05],[.456,.028],[.455,-.035],[.472,-.052],[.59,-.06]];
  mesh(pedestal,skinPatch(pedestalShell,hatch,.004),f.satin);
  mesh(pedestal,loft("x",[
    [-.735,.456,.545,.10],[-.625,.427,.577,.143],[-.493,.398,.562,.161],
    [-.379,.365,.513,.161],[-.251,.309,.468,.153],[-.152,.285,.432,.143],
    [-.077,.289,.423,.118],[-.048,.323,.414,.099],
  ],.65),f.black);
  const lock=facePoint(pedestalShell,.601,0,.007);
  rod(pedestal,f.alloy,lock,[lock[0]+.002,lock[1],lock[2]],.005,.005,12);

  let nearSide: T.Mesh | null = null;
  for (const side of [-1,1]) {
    const flank = assembly(side > 0 ? "Sağ arka kaporta" : "Sol arka kaporta", [-.10,.04,side*.35]);
    const edge: Point[] = [
      [-.905,.611,.117],[-.899,.66,.139],[-.84,.708,.169],[-.738,.748,.177],
      [-.602,.72,.183],[-.441,.678,.18],[-.294,.63,.168],[-.205,.564,.151],
      [-.144,.458,.127],[-.111,.379,.13],[-.172,.398,.163],[-.292,.431,.19],
      [-.421,.431,.198],[-.532,.405,.189],[-.688,.445,.169],[-.817,.496,.15],[-.895,.55,.118],
    ];
    const outline = edge.map(([x,y,z]): Point => [x,y,side*z]);
    const panel = mesh(flank, cover(outline,[-.555,.585,side*.178],[0,0,side],.058),f.paint);
    if (side > 0) nearSide = panel;
    const lowChrome: Point[]=[[-.537,.412,.186],[-.474,.428,.207],[-.393,.445,.21],
      [-.306,.449,.199],[-.218,.426,.18],[-.143,.399,.151],[-.121,.386,.142],
      [-.206,.411,.166],[-.314,.431,.19],[-.429,.428,.197]];
    mesh(flank, cover(lowChrome.map(([x,y,z])=>[x,y,z*side]),[-.326,.43,side*.197],[0,0,side],.004), f.chrome);
    const seamPath: Point[]=[[-.885,.638,.145],[-.83,.69,.179],[-.74,.725,.185],[-.64,.707,.197],
      [-.535,.682,.205],[-.431,.65,.201]];
    tube(flank,f.paintDark,seamPath.map(([x,y,z])=>[x,y,z*side]),.0025);
  }
  if (nearSide) {
    const badge = lettering(nearSide, [-.55,.58,.28], [0,0,-1], .286,.047,"Jupiter", "125");
    if (badge) nearSide.parent?.add(badge);
  }

  const rail = assembly("Arka tutamak ve stop", [-.30,.17,-.025]);
  const tail=mesh(rail,loft("y",[
    [.52,-.856,-.725,.084],[.554,-.899,-.718,.13],[.584,-.929,-.724,.151],
    [.614,-.937,-.721,.164],[.658,-.924,-.717,.169],[.686,-.89,-.716,.164],
    [.713,-.845,-.721,.149],[.742,-.792,-.73,.113],
  ],.75),f.paint);
  for (const side of [-1,1]) {
    const pts: Point[]=[[-.604,.756,.18],[-.701,.77,.186],[-.809,.801,.173],
      [-.854,.846,.145],[-.859,.858,.1],[-.857,.857,0]];
    tube(rail,f.paintDark,pts.map(([x,y,z])=>[x,y,z*side]),.016,10);
  }
  const rearFace:[number,number][]=[[.661,-.155],[.675,-.086],[.679,0],[.675,.086],
    [.661,.155],[.630,.157],[.594,.098],[.59,0],[.594,-.098],[.63,-.157]];
  mesh(rail,skinPatch(tail,rearFace,.009,-1),f.chrome);
  mesh(rail,skinPatch(tail,rearFace.map(([y,z])=>[.636+(y-.636)*.86,z*.965]),.012,-1,.003),f.red);
  for (const side of [-1,1]) {
    const end:[number,number][]=[[.66,.111],[.66,.149],[.646,.154],[.623,.145],[.605,.109],[.624,.103]];
    mesh(rail,skinPatch(tail,end.map(([y,z])=>[y,z*side]),.006,-1,.014),f.lens);
    const led:[number,number][]=[[.619,.018],[.620,.061],[.633,.094]];
    tube(rail,f.red,led.map(([y,z])=>facePoint(tail,y,z*side,.017,-1)),.0033,5);
  }

  const foot = assembly("Taban ve ayak basamağı", [.02,.15,.17]);
  mesh(foot,loft("x",[
    [-.46,.341,.384,.15],[-.37,.287,.365,.18],[-.22,.222,.332,.195],
    [-.065,.195,.302,.203],[.104,.193,.296,.207],[.248,.199,.296,.207],
    [.333,.231,.326,.198],[.366,.285,.355,.155],
  ],.52),f.paintDark);
  mesh(foot,loft("x",[
    [-.408,.354,.374,.139],[-.27,.312,.335,.186],[-.09,.282,.306,.197],
    [.107,.276,.299,.197],[.243,.278,.3,.197],[.347,.303,.328,.169],
  ],.39),f.rubber);
  for (let i=-4; i<=4;i++) {
    const z = i*.039;
    tube(foot,f.satin,[[-.245,.337,z],[-.115,.314,z],[.045,.302,z],[.19,.299,z],[.288,.307,z]],.0023, 5);
  }
  for (const side of [-1,1]) {
    rod(foot,f.alloy,[-.345,.337,.165*side],[-.427,.377,.177*side],.014,.012);
    tube(foot,f.paint,[[.289,.247,.194*side],[.148,.225,.205*side],[-.12,.224,.198*side],[-.25,.25,.192*side]],.006);
    tube(foot,f.black,[[-.396,.377,.173*side],[-.364,.366,.192*side],[-.307,.347,.203*side],[-.272,.342,.197*side]],.012);
    rod(foot,f.alloy,[-.383,.37,.174*side],[-.38,.369,.191*side],.011,.009,12);
  }

  const apron = assembly("Ön göğüs ve ışık kılavuzları", [.22,.11,.04]);
  const shield=mesh(apron,loft("y", [
    [.263,.269,.363,.131],[.305,.265,.4,.186],[.392,.281,.443,.211],
    [.495,.299,.486,.215],[.585,.316,.575,.201],[.636,.326,.628,.184],
    [.713,.327,.603,.196],[.803,.308,.548,.209],[.876,.278,.466,.186],
    [.925,.252,.389,.142],[.952,.246,.329,.093],
  ],.75,.31),f.paint);
  mesh(apron,loft("y",[
    [.291,.254,.325,.156],[.399,.26,.329,.193],[.53,.278,.348,.192],
    [.681,.29,.351,.175],[.8,.278,.354,.178],[.885,.258,.326,.143],[.928,.24,.311,.091],
  ],.73),f.satin);
  // Rider-facing storage pocket, filler cap and the ignition surround.
  const pocket:Point[]=[[.285,.784,.032],[.278,.787,.112],[.29,.772,.156],
    [.277,.693,.159],[.263,.647,.117],[.262,.645,.043],[.268,.674,.022]];
  mesh(apron,cover(pocket,[.269,.716,.095],[-1,0,0],.024),f.black);
  tube(apron,f.satin,[[.254,.772,.03],[.252,.778,.077],[.254,.778,.119],[.268,.766,.151]],.007);
  const cap=oval(apron,f.satin,[.27,.76,-.092],[.01,.041,.037]); cap.rotation.z=-.26;
  const filler=oval(apron,f.darkAlloy,[.263,.764,-.093],[.01,.029,.025]); filler.rotation.z=-.26;
  rod(apron,f.alloy,[.262,.854,-.115],[.251,.857,-.115],.014,.013,20);
  tube(apron,f.black,[[.249,.86,-.119],[.249,.855,-.11]],.0018,5);
  const centerPanel:[number,number][]=[[.92,-.09],[.927,0],[.92,.09],[.876,.152],
    [.826,.143],[.741,.092],[.657,.041],[.633,0],[.657,-.041],[.741,-.092],[.826,-.143],[.876,-.152]];
  mesh(apron,skinPatch(shield,centerPanel,.018),f.paintDark);
  for (const side of [-1,1]) {
    const cheek:[number,number][]=[[.358,.309],[.382,.395],[.446,.515],[.531,.585],
      [.495,.606],[.45,.573],[.388,.496],[.338,.368],[.33,.319]];
    mesh(apron,sidePatch(shield,cheek,.005,side),f.paint);
    const trim:[number,number][]=[[.865,.162],[.865,.18],[.818,.187],[.732,.167],
      [.641,.13],[.601,.118],[.612,.053],[.647,.044],[.724,.083],[.798,.121]];
    const glass:[number,number][]=[[.855,.165],[.854,.177],[.811,.181],[.766,.163],
      [.73,.135],[.701,.096],[.704,.082],[.756,.104],[.807,.134]];
    const shape=(points:[number,number][])=>points.map(([y,z]):[number,number]=>[y,z*side]);
    mesh(apron,skinPatch(shield,shape(trim),.006),f.chrome);
    mesh(apron,skinPatch(shield,shape(glass),.007,1,.007),f.lens);
    const guide:[number,number][]=[[.845,.168],[.807,.168],[.758,.14],[.712,.098]];
    tube(apron,f.whiteLed,guide.map(([y,z])=>facePoint(shield,y,z*side,.015)),.0035,6);
    for(let i=0;i<3;i++){
      const y=.754+i*.02,z=.123+i*.012;
      tube(apron,f.alloy,[facePoint(shield,y,z*side,.014),facePoint(shield,y+.013,(z+.014)*side,.014)],.0018,5);
    }
    const screw=facePoint(shield,.862,.057*side,.017);
    oval(apron,f.black,screw,[.004,.0045,.0045]);
  }
  const intake:[number,number][]=[[.605,-.111],[.619,-.057],[.625,0],[.619,.057],[.605,.111],
    [.593,.105],[.599,.047],[.601,0],[.599,-.047],[.593,-.105]];
  mesh(apron,skinPatch(shield,intake,.002),f.black);
  const tvs = lettering(apron.children[0] as T.Mesh,[.63,.807,0],[-1,0,0],.092,.028,"TVS");
  if (tvs) apron.add(tvs);

  const mudguard = assembly("Ön çamurluk", [.26,.16,-.145]);
  mesh(mudguard,loft("x",[
    [.405,.358,.388,.026],[.438,.383,.438,.058],[.496,.413,.482,.076],
    [.581,.445,.517,.083],[.658,.463,.528,.086],[.735,.447,.507,.082],
    [.81,.414,.474,.072],[.863,.382,.423,.059],[.893,.365,.378,.026],
  ],.8),f.paint);

  const cockpit=assembly("Gidon, far ve göstergeler", [.13,.34,-.04]);
  const pod=mesh(cockpit,loft("y",[
    [.89,.225,.311,.063],[.927,.198,.376,.109],[.963,.168,.42,.182],
    [1.011,.156,.444,.201],[1.055,.17,.424,.17],[1.078,.204,.376,.112],[1.088,.229,.325,.069],
  ],.73,.19),f.paint);
  const lamp=assembly("LED far ve optik mercek",[.38,.35,.085]);
  const light:[number,number][]=[[1.052,-.13],[1.056,-.064],[1.055,0],[1.056,.064],[1.052,.13],
    [1.04,.139],[.998,.113],[.979,.079],[.977,0],[.979,-.079],[.998,-.113],[1.04,-.139]];
  mesh(lamp,skinPatch(pod,light,.008),f.black);
  const surround=light.map(([y,z]):[number,number]=>[1.017+(y-1.017)*.91,z*.966]);
  mesh(lamp,skinPatch(pod,surround,.008,1,.005),f.chrome);
  const glass=light.map(([y,z]):[number,number]=>[1.017+(y-1.017)*.78,z*.91]);
  mesh(lamp,skinPatch(pod,glass,.007,1,.01),f.lens);
  for (let side=-1;side<=1;side+=2) {
    const projector:[number,number][]=[[1.04,.025],[1.042,.083],[1.03,.106],[1.005,.087],[.994,.058],[.998,.029]];
    mesh(lamp,skinPatch(pod,projector.map(([y,z])=>[y,side*z]),.001,1,.0175),f.white);
    const line:[number,number][]=[[1.028,.106],[1.007,.089],[.995,.064],[.993,.027]];
    tube(lamp,f.whiteLed,line.map(([y,z])=>facePoint(pod,y,z*side,.02)),.0025);
  }
  tube(lamp,f.chrome,[facePoint(pod,.99,0,.02),facePoint(pod,1.017,0,.021),facePoint(pod,1.04,0,.02)],.0025);
  const visor: Point[]=[[.293,1.069,-.125],[.286,1.1,-.101],[.283,1.118,-.053],
    [.284,1.124,0],[.283,1.118,.053],[.286,1.1,.101],[.293,1.069,.125],[.367,1.07,.109],
    [.402,1.067,0],[.367,1.07,-.109]];
  mesh(cockpit,cover(visor,[.319,1.09,0],[0,1,0],.009),f.satin);
  const dial = oval(cockpit,f.darkAlloy,[.195,1.044,0],[.062,.026,.095]); dial.rotation.z=.47;
  const speedo=oval(cockpit,f.white,[.186,1.056,0],[.049,.016,.078]); speedo.rotation.z=.47;
  tube(cockpit,f.red,[[.182,1.07,0],[.169,1.067,.043]],.0023,5);
  for(const side of [-1,1]) {
    tube(cockpit,f.darkAlloy,[[.247,.991,.127*side],[.214,.993,.188*side],[.181,.984,.266*side]],.014);
    rod(cockpit,f.black,[.196,.989,.182*side],[.176,.982,.239*side],.027,.024);
    oval(cockpit,side>0?f.red:f.amber,[.18,1.004,.211*side],[.0048,.004,.009]);
    rod(cockpit,f.rubber,[.183,.984,.229*side],[.143,.972,.336*side],.016,.018);
    for (let i=0;i<9;i++) {
      const t=i/10, x=.179-.033*t,y=.983-.01*t,z=(.24+.093*t)*side;
      rod(cockpit,f.tread,[x,y,z],[x-.001,y,z+side*.003],.0181,.0181,10);
    }
    tube(cockpit,f.alloy,[[.215,.989,.215*side],[.23,.976,.248*side],[.21,.959,.298*side],[.18,.954,.342*side]],.005);
    oval(cockpit,f.alloy,[.18,.954,.342*side],[.007,.007,.007]);
    const mirrorGroup=assembly(side===1?"Sağ dikiz aynası":"Sol dikiz aynası",[.09,.45,.20*side]);
    tube(mirrorGroup,f.chrome,[[.231,1.01,.169*side],[.222,1.059,.193*side],[.195,1.102,.248*side],[.179,1.134,.278*side]],.0048);
    const mirror: Point[]=[[.179,1.162,.251],[.172,1.19,.25],[.165,1.206,.271],
      [.152,1.208,.322],[.146,1.192,.346],[.153,1.16,.339],[.165,1.149,.306],[.176,1.151,.27]];
    mesh(mirrorGroup,cover(mirror.map(([x,y,z])=>[x,y-.032,z*side]),[.163,1.146,.299*side],[1,.12,.1*side],.018),f.black);
    mesh(mirrorGroup,cover(mirror.map(([x,y,z])=>[x-.006,1.146+(y-1.178)*.86,(.299+(z-.299)*.88)*side]),
      [.158,1.146,.299*side],[-1,.15,-.04*side],.005),f.chrome);
  }

  for (const {object} of parts) batch(object as T.Group);
  return {root, parts};
}

// Project the lettering onto the actual curved body so the emblems follow its surface.
function lettering(panel: T.Mesh, center: Point, direction: Point, width: number, height: number, title: string, suffix = "") {
  if (typeof document === "undefined") return;
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 112;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.textBaseline="middle"; ctx.fillStyle="#e5e6ee";
  ctx.font = "italic 700 91px Arial, sans-serif";
  ctx.fillText(title, 7, 59, suffix ? 360 : 488);
  if (suffix) { ctx.font="italic 700 56px Arial, sans-serif"; ctx.fillStyle="#ea9465"; ctx.fillText(suffix,351,64,151); }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  const finish=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
  const geom=new T.PlaneGeometry(width,height,14,4);
  const pos=geom.getAttribute("position"), ray=new T.Raycaster(), c=v(center), dir=v(direction);
  const right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),dir).negate().normalize();
  panel.updateMatrixWorld(true);
  for(let i=0;i<pos.count;i++){
    const origin = c.clone().addScaledVector(right,pos.getX(i)).addScaledVector(new T.Vector3(0,1,0),pos.getY(i));
    ray.set(origin,dir);
    const hit=ray.intersectObject(panel,false)[0];
    const point=hit ? hit.point.addScaledVector(dir,-.0015) : origin;
    pos.setXYZ(i,point.x,point.y,point.z);
  }
  geom.computeVertexNormals();
  return new T.Mesh(geom,finish);
}

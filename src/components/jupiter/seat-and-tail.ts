import * as T from "three";
import { cover, facePoint, loft, mesh, oval, rod, skinPatch, storageWell, tube, v, type Finishes, type Point, type Section } from "./surfaces";
import { fixing, handed, inscription, moulding, wiring, type AssemblyFactory } from "./exterior";
import { panelPrint } from "./livery";
import { inSystem } from "./disassembly";

// Profile digitised against the wheel centres in the supplied orange side view.
// Variables are station, lower seam, top deck and half-width of the cushion.
const seatProfile: Section[]=[
  [-.839,.802,.817,.041],[-.81,.778,.843,.113],[-.746,.748,.845,.169],
  [-.638,.726,.838,.199],[-.548,.712,.832,.212],[-.469,.69,.828,.218],
  [-.36,.658,.815,.213],[-.261,.621,.803,.198],[-.20,.611,.804,.185],
  [-.106,.611,.807,.174],[-.044,.614,.806,.161],[-.011,.614,.793,.141],
  [.011,.62,.774,.104],[.025,.624,.757,.077],[.031,.633,.747,.034],
];
const wellProfile: Section[]=[
  [-.813,.71,.781,.058],[-.737,.561,.754,.155],[-.608,.502,.718,.185],
  [-.44,.447,.679,.177],[-.275,.394,.63,.153],[-.164,.333,.609,.133],
  [-.09,.313,.609,.123],[-.048,.392,.607,.112],[-.027,.563,.614,.08],
];

export function buildSeatAndTail(assembly:AssemblyFactory,f:Finishes) {
  const seat=assembly("Sele kılıfı",[-.09,.79,.11],0);
  // Let the broad studio environment shade the upholstery. A small directional
  // source otherwise stamps the mirrors and switchgear onto the nose of the seat.
  f.leather.userData.receiveStudioShadow=false;
  const upholstery=seatProfile.map(([x,bottom,top,w])=>{
    const h=top-bottom;
    const contour:[number,number][]=[[-.82,.015],[-.95,.06],[-1,.21],[-1.01,.59],[-.96,.8],
      [-.82,.91],[-.57,.976],[-.25,1],[0,.994],[.25,1],[.57,.976],[.82,.91],
      [.96,.8],[1.01,.59],[1,.21],[.95,.06],[.82,.015]];
    return contour.map(([z,y]):Point=>[x,bottom+h*y,w*z]);
  });
  moulding(seat,upholstery,[0,1,0],f.leather,f.black,.0034);
  for(const index of [0,seatProfile.length-1]){
    const [x,b,t]=seatProfile[index],end=index===0?-1:1;
    mesh(seat,cover(upholstery[index],[x,(b+t)/2,0],[end,0,0],.0018),f.leather);
  }
  for(const side of [-1,1]){
    const welting=seatProfile.slice(1,-1).map(([x,b,t,w]):Point=>[x,b+(t-b)*.17,w*side]);
    tube(seat,f.black,welting,.0029,6);
    // The pillion and front gusset seams bend over the flank of the upholstery.
    for(const [x,i] of [[-.533,4],[-.041,10]]){
      const [,bottom,top,w]=seatProfile[i];
      const seam:Point[]=[[x-.037,top-.012,w*.77],[x-.021,top-.023,w*.93],
        [x,top-.047,w*1.005],[x+.016,bottom+.015,w],[x+.022,bottom+.006,w*.97]];
      const curve=new T.CatmullRomCurve3(seam.map(p=>v(handed(p,side))));
      tube(seat,f.black,seam.map(p=>handed(p,side)),.0017,5);
      for(let n=0;n<18;n++){
        const a=curve.getPointAt(n/18),b=curve.getPointAt((n+.47)/18);
        a.x+=.0022;b.x+=.0022;
        rod(seat,f.seam,a.toArray() as Point,b.toArray() as Point,.00065,.00065,5);
      }
    }
  }
  const foam=assembly("Sele süngeri",[-.055,.60,.018],1);
  const foamFinish=new T.MeshStandardMaterial({color:0xab9671,roughness:.96,side:T.DoubleSide});
  mesh(foam,loft("x",seatProfile.map(([x,b,t,w])=>[x*.97-.015,b+.009,t-.014,w*.84]),.67),foamFinish);
  // Lift and slide the tray towards the steering column, clear of the bin mouth.
  const pan=assembly("Pres sele tabanı",[.26,.53,.18],1);
  mesh(pan,loft("x",seatProfile.map(([x,b,,w])=>[x,b-.01,b+.005,w*.9]),.46),f.black);
  for(const s of [-1,1]){
    for(const [x,y,z] of [[-.702,.731,.138],[-.222,.610,.13]]){
      const buffer=assembly("Sele dayama takozu",[-.055,.29,.27*s+(x+.5)*.2],3);
      rod(buffer,f.rubber,[x,y-.012,z*s],[x,y-.027,z*s],.012,.013);
    }
    const hinge=assembly("Sele menteşe kulağı",[-.065,.36,.24*s],1);
    rod(hinge,f.alloy,[-.036,.61,.058*s],[-.033,.633,.058*s],.0065);
    rod(hinge,f.darkAlloy,[-.034,.61,.044*s],[-.034,.61,.068*s],.0072);
    fixing(assembly,f,"Sele menteşe cıvatası",[-.035,.628,.058*s],[0,1,0],[.09,.47,.21*s],.0048);
  }
  const pin=assembly("Sele menteşe pimi",[.03,.36,.37],3);
  rod(pin,f.chrome,[-.034,.61,-.073],[-.034,.61,.073],.0033);
  const latch=assembly("Sele kilit karşılığı",[-.23,.34,.19],1);
  tube(latch,f.chrome,[[-.69,.742,-.018],[-.69,.722,-.018],[-.69,.716,0],[-.69,.722,.018],[-.69,.742,.018]],.0033);

  const bin=assembly("Sele altı saklama haznesi",[-.22,.20,-.13],1);
  mesh(bin,storageWell(wellProfile),f.black);
  const rim=assembly("Bagaj ağız contası",[-.085,.33,-.018],0);
  const rimEdge=wellProfile.map(([x,,t,w]):Point=>[x,t,w*.971]);
  tube(rim,f.rubber,[...rimEdge,...[...rimEdge].reverse().map(p=>handed(p,-1))],.0041,8,true);
  for(const [x,b,t,w] of wellProfile.slice(2,5)){
    const y=b+(t-b)*.19;
    tube(bin,f.satin,[[x,y+.012,-w*.66],[x,y+.002,-w*.35],[x,y,0],[x,y+.002,w*.35],[x,y+.012,w*.66]],.0024,6);
  }
  const body = inSystem(assembly, "body");
  const pedestal=body("Sele önü iç grenajı",[-.06,.09,-.36],0);
  const front=mesh(pedestal,loft("y",[
    [.319,-.176,-.053,.104],[.343,-.19,-.035,.134],[.433,-.218,-.045,.149],
    [.506,-.241,-.05,.148],[.569,-.255,-.033,.152],[.608,-.259,-.017,.149],
    [.622,-.262,-.029,.133],
  ],.61),f.black);
  const access=body("Sele önü servis kapağı",[.012,.16,-.43],0);
  const hatch:[number,number][]=[[.548,-.063],[.562,-.008],[.557,.05],[.531,.06],
    [.417,.05],[.398,.027],[.398,-.041],[.419,-.058]];
  mesh(access,skinPatch(front,hatch,.0028),f.satin);
  fixing(body,f,"Servis kapağı vidası",facePoint(front,.541,0,.004),[1,0,0],[.10,.21,-.49]);

  buildRearBody(body,f);
}

function buildRearBody(assembly:AssemblyFactory,f:Finishes) {
  // The side panel has a rolled upper shoulder, a broad convex badge field and
  // a sharply tucked lower edge. Its width changes at each of these creases.
  const stations=[
    [-.942,.641,.616,.565,.110,.134,.129,.102],[-.902,.67,.645,.538,.139,.176,.179,.138],
    [-.831,.694,.671,.502,.157,.199,.21,.15],[-.744,.71,.685,.472,.163,.215,.228,.163],
    [-.628,.716,.685,.426,.165,.22,.239,.18],[-.556,.708,.67,.405,.17,.222,.238,.187],
    [-.468,.688,.647,.425,.175,.223,.232,.19],[-.39,.663,.626,.437,.173,.217,.221,.187],
    [-.313,.638,.602,.432,.168,.208,.211,.179],[-.247,.604,.571,.417,.163,.20,.204,.173],
    [-.197,.551,.518,.406,.154,.182,.191,.164],[-.145,.467,.449,.39,.144,.165,.171,.156],
    [-.102,.391,.39,.376,.134,.148,.152,.138],
  ];
  for(const s of [-1,1]){
    const side=s===1?"Sağ":"Sol";
    const flank=assembly(side+" arka kaporta",[-.165,.105,.53*s],0);
    const rows=stations.map(([x,top,crease,bottom,zt,zc,zb,zl])=>{
      const h=crease-bottom;
      const profile:Point[]=[[x,top,zt-.003],[x,top-.004,zt+.009],[x,crease+.008,zc-.008],
        [x,crease,zc],[x,crease-h*.17,zc+.009],[x,crease-h*.52,zb],
        [x,bottom+h*.16,(zb+zl)/2+.006],[x,bottom+.004,zl],[x,bottom,zl-.007]];
      return profile.map(p=>handed(p,s));
    });
    const panel=moulding(flank,rows,[0,0,s],f.paint,f.black);
    // Two aligned print bands leave the separate factory badge visible in the centre.
    panelPrint(panel,f.brandPrint,[-.51,.623,.39*s],[0,0,s],.19);
    for (const [x,y,w] of [[-.737,.635,.139],[-.323,.535,.139],[-.585,.487,.139]]) {
      panelPrint(panel,f.brandWatermark,[x,y,.39*s],[0,0,s],w);
    }
    for(const [x,y,z] of [[-.88,.615,.16],[-.6,.67,.195],[-.19,.456,.155]]){
      rod(flank,f.black,[x,y,(z-.003)*s],[x,y,(z-.021)*s],.007,.008);
      fixing(assembly,f,side+" grenaj vidası",[x,y,(z-.018)*s],[0,0,-s],[-.22+(x+.5)*.54,.13,.71*s],.004);
    }
    const badge=assembly(side+" Jupiter 125 arması",[-.2,.26,.67*s],0);
    const word=inscription(panel,[-.581,.567,.35*s],[0,0,-s],.28,.049,"Jupiter","125",f.insignia);
    if(word)badge.add(word);
    const trim=assembly(side+" alt krom çıta",[-.07,-.094,.66*s],0);
    const chromeRows=stations.slice(5).map(([x,,,bottom,,,,zl],i,a)=>{
      const amount=Math.sin(Math.PI*i/(a.length-1))*.027+.0015;
      return [[x,bottom+.002,(zl+.003)*s],[x,bottom-amount*.14,(zl+.012)*s],
        [x,bottom-amount*.70,(zl+.008)*s],[x,bottom-amount,(zl-.002)*s]] as Point[];
    });
    moulding(trim,chromeRows,[0,0,s],f.chrome,f.darkAlloy,.002);
    const mount=assembly(side+" marşpiyel arka içliği",[-.085,-.055,.36*s],0);
    const liner:Point[]=[[-.71,.433,.143],[-.59,.454,.174],[-.34,.455,.18],[-.13,.388,.149],
      [-.08,.319,.131],[-.24,.304,.158],[-.405,.35,.159],[-.55,.38,.146],[-.69,.399,.13]];
    mesh(mount,cover(liner.map(p=>handed(p,s)),[-.396,.389,.156*s],[0,0,s],.016),f.black);
  }
  const tail=assembly("Stop çevresi ve kuyruk paneli",[-.38,.15,-.025],0);
  const shell=mesh(tail,loft("y",[
    [.535,-.903,-.77,.094],[.559,-.935,-.744,.14],[.593,-.947,-.738,.161],
    [.63,-.944,-.733,.174],[.662,-.921,-.721,.173],[.686,-.889,-.722,.165],
    [.714,-.846,-.726,.153],[.74,-.799,-.732,.116],
  ],.67),f.paint);
  const tailDeck:Point[][]=[
    [[-.913,.665,-.138],[-.929,.679,-.087],[-.932,.686,0],[-.929,.679,.087],[-.913,.665,.138]],
    [[-.874,.689,-.156],[-.892,.707,-.095],[-.893,.714,0],[-.892,.707,.095],[-.874,.689,.156]],
    [[-.805,.707,-.166],[-.828,.729,-.102],[-.833,.742,0],[-.828,.729,.102],[-.805,.707,.166]],
    [[-.736,.715,-.167],[-.758,.742,-.11],[-.764,.758,0],[-.758,.742,.11],[-.736,.715,.167]],
  ];
  const tailTop=moulding(tail,tailDeck,[0,1,0],f.paint,f.black,.0032);
  panelPrint(tailTop,f.brandWatermark,[-.855,1.05,0],[0,1,0],.13);
  const chassis = inSystem(assembly, "chassis");
  const grab=chassis("Döküm yolcu tutamağı",[-.29,.39,.075],0);
  for(const s of [-1,1]){
    const outline=[
      [-.573,.714,.163,.011],[-.63,.72,.186,.021],[-.73,.745,.192,.022],[-.803,.782,.175,.024],
      [-.859,.834,.156,.02],[-.87,.853,.12,.017],[-.865,.854,.057,.016],[-.862,.853,0,.015],
    ];
    const rows=outline.map(([x,y,z,w])=>([[x+w*.48,y-w*.64,z-.007],[x+w*.7,y,z+.004],
      [x+w*.37,y+w*.66,z+.008],[x-w*.44,y+w*.69,z+.009],[x-w*.65,y,z+.002],
      [x-w*.35,y-w*.64,z-.005],[x+w*.48,y-w*.64,z-.007]] as Point[]).map(p=>handed(p,s)));
    moulding(grab,rows,[0,1,0],f.paintDark,f.satin,.002);
    fixing(chassis,f,"Arka tutamak bağlantı cıvatası",[-.617,.711,.169*s],[0,1,0],[-.36,.5,.25*s],.006);
  }
  const lighting = inSystem(assembly, "lighting");
  const stopOutline:[number,number][]=[[.658,-.157],[.675,-.115],[.68,0],[.675,.115],
    [.658,.157],[.629,.16],[.594,.115],[.586,0],[.594,-.115],[.629,-.16]];
  const socket=lighting("Arka lamba gövdesi",[-.515,.205,-.01],1);
  mesh(socket,skinPatch(shell,stopOutline,.008,-1),f.black);
  const reflector=lighting("Stop reflektörü",[-.64,.24,-.027],1);
  mesh(reflector,skinPatch(shell,stopOutline.map(([y,z])=>[.637+(y-.637)*.9,z*.96]),.008,-1,.005),f.chrome);
  const circuit=lighting("Stop LED taşıyıcısı",[-.72,.21,.145],1);
  for(const s of [-1,1])for(let i=1;i<=6;i++){
    const z=s*(.012+i*.014);
    oval(circuit,f.red,facePoint(shell,.627,z,.014,-1),[.003,.006,.004]);
  }
  const glass=lighting("Kırmızı stop camı",[-.77,.30,-.045],0);
  const redGlass=new T.MeshPhysicalMaterial({color:0xa81924,emissive:0x370905,emissiveIntensity:.09,
    metalness:.04,roughness:.18,clearcoat:1,transparent:true,opacity:.68,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
  mesh(glass,skinPatch(shell,stopOutline.map(([y,z])=>[.637+(y-.637)*.86,z*.96]),.012,-1,.013),redGlass);
  for(let i=-9;i<=9;i++){
    const z=i*.011;
    const base=facePoint(shell,.602+Math.abs(z)*.06,z,.015,-1);
    const mid=facePoint(shell,.626+Math.abs(z)*.04,z+.001,.016,-1);
    const end=facePoint(shell,.652+Math.abs(z)*.04,z,.015,-1);
    tube(circuit,f.red,[base,mid,end],.0019,5);
  }
  for(const s of [-1,1]){
    const wing=lighting((s===1?"Sağ":"Sol")+" arka sinyal camı",[-.65,.19,.33*s],0);
    const edge:[number,number][]=[[.657,.113],[.658,.15],[.644,.156],[.62,.145],[.606,.108],[.626,.099]];
    mesh(wing,skinPatch(shell,edge.map(([y,z])=>[y,z*s]),.007,-1,.02),f.lens);
    const wrap=[
      [-.952,.615,.112,.025],[-.944,.629,.144,.035],[-.914,.644,.168,.036],
      [-.876,.657,.184,.032],[-.838,.669,.197,.022],[-.812,.677,.204,.005],
    ];
    const sideRows=wrap.map(([x,y,z,h])=>([[x,y-h*.38,z],
      [x,y-h*.09,z+.006],[x,y+h*.49,z+.004],[x,y+h*.63,z-.001]] as Point[]).map(p=>handed(p,s)));
    moulding(reflector,sideRows,[0,.25,s],f.opticChrome,f.black,.0028);
    const lensRows=sideRows.map(row=>row.map(([x,y,z]):Point=>[x-.001,y+.0005,z+.004*s]));
    moulding(wing,lensRows,[0,.25,s],f.lens,f.lens,.0014);
    tube(glass,f.red,wrap.slice(1).map(([x,y,z,h]):Point=>[x,y+h*.62,(z+.002)*s]),.003,8);
    const bulb=lighting("Arka sinyal ampulü",[-.52,.135,.285*s],1);
    oval(bulb,f.amber,facePoint(shell,.632,.136*s,.016,-1),[.008,.008,.009]);
    fixing(lighting,f,"Stop sabitleme vidası",[-.878,.637,.133*s],[-1,0,0],[-.59,.08,.34*s],.004);
  }
  const loom=lighting("Stop tesisatı",[-.42,.025,-.23],1);
  wiring(loom,f,[[-.893,.62,0],[-.818,.64,-.021],[-.699,.658,-.086],[-.571,.646,-.115]]);
}

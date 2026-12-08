import * as T from "three";
import { loft, mesh, oval, rod, tube, type Finishes, type Point } from "./surfaces";
import { fixing, moulding, type AssemblyFactory } from "./exterior";
import { panelPrint } from "./livery";
import { inSystem } from "./disassembly";

export function buildFloor(assembly:AssemblyFactory,f:Finishes) {
  const deck=assembly("Ayak basma tablası",[.012,-.11,-.33],0);
  const stations=[
    [-.438,.37,.345,.142],[-.365,.337,.302,.171],[-.255,.313,.249,.191],
    [-.15,.31,.215,.201],[-.028,.306,.194,.204],[.108,.302,.186,.205],
    [.234,.298,.184,.201],[.317,.302,.196,.194],[.362,.319,.218,.172],
  ];
  const rows=stations.map(([x,y,,w])=>[-1,-.98,-.88,-.55,0,.55,.88,.98,1].map(t=>
    [x,y+.011*Math.abs(t)**5,w*t] as Point));
  moulding(deck,rows,[0,1,0],f.satin,f.black,.005);
  const mat=assembly("Desenli kauçuk taban paspası",[.05,.21,.12],0);
  const matRows=stations.slice(1,-1).map(([x,y,,w])=>[-1,-.88,-.4,0,.4,.88,1].map(t=>
    [x,y+.004+.008*Math.abs(t)**5,w*t*.91] as Point));
  moulding(mat,matRows,[0,1,0],f.rubber,f.rubber,.003);
  for(let row=0;row<13;row++)for(let col=-3;col<=3;col++){
    const x=-.23+row*.039,z=col*.041+(row%2)*.012;
    const y=.312-(x+.23)*.029+.0065;
    tube(mat,f.tread,[[x-.011,y,z-.012],[x-.004,y+.0005,z],[x+.004,y,z+.011]],.0012,5);
  }
  const belly=assembly("Alt motor koruma paneli",[.05,-.16,-.22],0);
  mesh(belly,loft("x",stations.map(([x,,b,w])=>[x,b-.004,b+.019,w*.89]),.55),f.black);
  for(const s of [-1,1]){
    const name=s===1?"Sağ":"Sol";
    const skirt=assembly(name+" marşpiyel",[.008,-.115,.49*s],0);
    const sideRows=stations.map(([x,top,low,w],i)=>{
      const h=top-low,crest=.008*Math.sin(Math.PI*i/(stations.length-1));
      return [[x,top+.002,(w-.005)*s],[x,top-.006,(w+.004)*s],
        [x,top-h*.28,(w+.002+crest)*s],[x,low+h*.36,(w-.006)*s],
        [x,low+.005,(w-.028)*s],[x,low,(w-.041)*s]] as Point[];
    });
    const skin=moulding(skirt,sideRows,[0,0,s],f.paint,f.black);
    panelPrint(skin,f.brandWatermark,[-.057,.25,.34*s],[0,0,s],.13);
    panelPrint(skin,f.brandWatermark,[.148,.245,.34*s],[0,0,s],.13);
    const pivot=assembly(name+" yolcu basamak mesnedi",[-.16,.015,.41*s],1,"chassis");
    rod(pivot,f.darkAlloy,[-.384,.354,.163*s],[-.384,.354,.185*s],.019,.017);
    const peg=assembly(name+" katlanır yolcu basamağı",[-.14,.08,.565*s],1,"chassis");
    tube(peg,f.darkAlloy,[[-.391,.366,.185*s],[-.349,.355,.195*s],[-.306,.345,.2*s],[-.27,.341,.195*s]],.0125,8);
    for(let i=0;i<6;i++)oval(peg,f.rubber,[-.361+i*.014,.355-i*.0024,.199*s],[.004,.012,.006]);
    fixing(inSystem(assembly,"chassis"),f,name+" basamak pimi",[-.384,.354,.188*s],[0,0,s],[-.22,.08,.66*s],.0066);
    for(const x of [-.125,.243]){
      fixing(assembly,f,name+" taban sabitleme vidası",[x,.307,.154*s],[0,1,0],[x*.5,.14,.34*s],.0046);
    }
  }
}

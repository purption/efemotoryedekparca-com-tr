import * as T from "three";
import { mesh, rod, tube, v, type Finishes, type Point } from "./surfaces";

export type AssemblyStage = 0 | 1 | 2 | 3;
export type AssemblyFactory = (name: string, offset: Point, stage?: AssemblyStage) => T.Group;
export const handed = ([x,y,z]: Point, side: number): Point => [x,y,z*side];
export const mix = (a: Point,b: Point,t: number): Point => [T.MathUtils.lerp(a[0],b[0],t),T.MathUtils.lerp(a[1],b[1],t),T.MathUtils.lerp(a[2],b[2],t)];

// A moulded sheet interpolated through measured contour lines, with real wall
// thickness, a matte inside and closed perimeter edges when viewed detached.
export function moulding(group:T.Group, rows:Point[][], outward:Point, face:T.Material, inside:T.Material, thickness=.0032) {
  const across=Math.max(6,(rows[0].length-1)*4), along=Math.max(8,(rows.length-1)*4);
  const cross=rows.map(row=>new T.CatmullRomCurve3(row.map(v),false,"catmullrom",.38));
  const lines=Array.from({length:across+1},(_,i)=>new T.CatmullRomCurve3(cross.map(curve=>curve.getPoint(i/across)),false,"catmullrom",.38));
  const positions:number[]=[],uv:number[]=[],indices:number[]=[];
  for(let j=0;j<=along;j++)for(let i=0;i<=across;i++){
    const point=lines[i].getPoint(j/along);
    positions.push(point.x,point.y,point.z);uv.push(j/along,i/across);
  }
  const stride=across+1,mid=Math.floor(along/2)*stride+Math.floor(across/2);
  const at=(i:number)=>new T.Vector3().fromArray(positions,i*3);
  const reverse=at(mid+1).sub(at(mid)).cross(at(mid+stride).sub(at(mid))).dot(v(outward))<0;
  for(let j=0;j<along;j++)for(let i=0;i<across;i++) {
    const a=j*stride+i,b=a+1,c=a+stride,d=c+1;
    indices.push(...(reverse?[a,c,b,b,c,d]:[a,b,c,b,d,c]));
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const front=mesh(group,geometry,face);
  const normals=geometry.getAttribute("normal");
  const innerPositions=positions.map((p,i)=>p-thickness*normals.array[i]);
  const back=new T.BufferGeometry();
  back.setAttribute("position",new T.Float32BufferAttribute(innerPositions,3));
  back.setAttribute("uv",geometry.getAttribute("uv").clone());
  back.setIndex(Array.from(indices).reverse());back.computeVertexNormals();
  mesh(group,back,inside);
  const boundary:number[]=[];
  for(let i=0;i<=across;i++)boundary.push(i);
  for(let j=1;j<=along;j++)boundary.push(j*stride+across);
  for(let i=across-1;i>=0;i--)boundary.push(along*stride+i);
  for(let j=along-1;j>0;j--)boundary.push(j*stride);
  const rimPositions:number[]=[],rimIndex:number[]=[],rimUv:number[]=[];
  boundary.forEach((index,k)=>{
    rimPositions.push(...positions.slice(index*3,index*3+3),...innerPositions.slice(index*3,index*3+3));
    rimUv.push(k/boundary.length,0,k/boundary.length,1);
    const a=2*k,b=2*((k+1)%boundary.length);rimIndex.push(a,b,a+1,b,b+1,a+1);
  });
  const rim=new T.BufferGeometry();
  rim.setAttribute("position",new T.Float32BufferAttribute(rimPositions,3));
  rim.setAttribute("uv",new T.Float32BufferAttribute(rimUv,2));
  rim.setIndex(rimIndex);rim.computeVertexNormals();mesh(group,rim,inside);
  return front;
}

export function fixing(assembly:AssemblyFactory,f:Finishes,name:string,tip:Point,normal:Point,offset:Point,size=.005) {
  const group=assembly(name,offset,3),axis=v(normal).normalize(),center=v(tip);
  const point=(distance:number):Point=>center.clone().addScaledVector(axis,distance).toArray() as Point;
  rod(group,f.darkAlloy,point(-size*2.8),point(0),size*.43,size*.46,10);
  rod(group,f.alloy,point(-size*.12),point(size*.13),size*1.08,size*1.08,18);
  rod(group,f.darkAlloy,point(size*.13),point(size*.52),size*.83,size*.79,6);
  return group;
}

export function wiring(group:T.Group,f:Finishes,points:Point[],radius=.0032) {
  tube(group,f.black,points,radius,6);
  const end=points.at(-1)!;
  const dir=v(end).sub(v(points.at(-2)!)).normalize().multiplyScalar(.014);
  const plug=mesh(group,new T.BoxGeometry(.012,.009,.018),f.satin);
  plug.position.copy(v(end));plug.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),dir.normalize());
}

export function inscription(panel:T.Mesh, center:Point,direction:Point,width:number,height:number,title:string,suffix="", decal?:T.Material) {
  if(decal && "map" in decal && decal.map)return curvedDecal(panel,center,direction,width,height,decal);
  if(typeof document==="undefined")return;
  const canvas=document.createElement("canvas");canvas.width=512;canvas.height=96;
  const ctx=canvas.getContext("2d");if(!ctx)return;
  ctx.textBaseline="middle";ctx.fillStyle="#e5e6eb";ctx.font="italic 700 92px Arial, sans-serif";
  ctx.fillText(title,4,49,suffix?348:504);
  if(suffix){ctx.font="italic 700 60px Arial, sans-serif";ctx.fillStyle="#c68e73";ctx.fillText(suffix,354,51,150);}
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshStandardMaterial({map:texture,transparent:true,roughness:.36,metalness:.48,depthWrite:false,side:T.DoubleSide});
  return curvedDecal(panel,center,direction,width,height,material);
}

function curvedDecal(panel:T.Mesh,center:Point,direction:Point,width:number,height:number,material:T.Material) {
  const geom=new T.PlaneGeometry(width,height,18,4);
  const pos=geom.getAttribute("position"), ray=new T.Raycaster(), c=v(center), dir=v(direction);
  const right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),dir).negate().normalize();
  panel.updateMatrixWorld(true);
  for(let i=0;i<pos.count;i++){
    const origin=c.clone().addScaledVector(right,pos.getX(i)).addScaledVector(new T.Vector3(0,1,0),pos.getY(i));
    ray.set(origin,dir);const hit=ray.intersectObject(panel,false)[0];
    const point=hit?hit.point.addScaledVector(dir,-.0011):origin;
    pos.setXYZ(i,point.x,point.y,point.z);
  }
  geom.computeVertexNormals();
  return new T.Mesh(geom,material);
}

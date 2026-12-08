import { Matrix4, Vector3, type PerspectiveCamera } from "three";
import type { SystemId } from "./disassembly";

type Rect = { x: number; y: number; width: number; height: number };
export type InspectionPart = {
  name: string; system: SystemId; detail: number; fixed: boolean;
  center: Vector3; points: Vector3[]; yaw: number;
};
export type InspectionViewport = {
  width: number; height: number; camera: PerspectiveCamera; pivot: Matrix4;
  area: Rect; obstacles?: Rect[];
};

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const right = (r: Rect) => r.x + r.width;
const bottom = (r: Rect) => r.y + r.height;
const inset = (r: Rect, d: number): Rect => ({x:r.x+d, y:r.y+d, width:r.width-2*d, height:r.height-2*d});
const inside = (a: Rect,b: Rect) => a.x >= b.x && a.y >= b.y && right(a) <= right(b) && bottom(a) <= bottom(b);

// Maximal empty rectangles retain both choices at an L-shaped gap. A washer
// can use the sliver beside a fairing even when the next large part cannot.
function occupy(free: Rect[], used: Rect) {
  const result: Rect[] = [];
  for (const box of free) {
    if (right(box) <= used.x || right(used) <= box.x || bottom(box) <= used.y || bottom(used) <= box.y) {
      result.push(box); continue;
    }
    if (box.x < used.x) result.push({...box,width:used.x-box.x});
    if (right(box) > right(used)) result.push({...box,x:right(used),width:right(box)-right(used)});
    if (box.y < used.y) result.push({...box,height:used.y-box.y});
    if (bottom(box) > bottom(used)) result.push({...box,y:bottom(used),height:bottom(box)-bottom(used)});
  }
  return result.filter((r,i) => r.width > .5 && r.height > .5 && !result.some((other,j) =>
    i !== j && inside(r,other) && (j < i || !inside(other,r))));
}

function sector(part: InspectionPart) {
  const {system,center:c} = part;
  if (system === "saddle") {
    const layer = part.name === "Sele kılıfı" ? 0 : part.name === "Sele süngeri" ? 1 : part.name === "Pres sele tabanı" ? 2 : 3;
    return [.57, .07 + layer * .058];
  }
  if (system === "runningGear") return [c.x > 0 ? .12 : .89, .80 + .08 * (c.y < .3 ? 1 : -1)];
  if (system === "engine") return [.53 - c.x * .22, .85 - c.y * .09];
  if (system === "body") return [c.x > 0 ? .17 : .86, .36 - (c.y - .5) * .18];
  if (system === "lighting") return [c.x > 0 ? .19 : .84, .21];
  if (system === "electrical") return [.26, .56];
  return [.80, .56];
}

type Profile = {
  index: number; left: number; right: number; top: number; bottom: number;
  near: number; depth: number; targetX: number; targetY: number; priority: number;
};

export function layoutInspection(parts: InspectionPart[], viewport: InspectionViewport): Float32Array {
  const {area,width,height,camera,pivot} = viewport;
  const output = new Float32Array(parts.length * 4);
  if (area.width < 2 || area.height < 2) return output;
  const localToEye = new Matrix4().multiplyMatrices(camera.matrixWorldInverse, pivot);
  const eyeToLocal = localToEye.clone().invert();
  const projection = camera.projectionMatrix.elements;
  const fx = projection[0] * width / 2, fy = projection[5] * height / 2;
  const cx = (1-projection[8])*width/2, cy = (1+projection[9])*height/2;
  const gap = clamp(Math.min(area.width,area.height)*.0052, 1.45, 5.2);
  const profiles: Profile[] = [];
  let available = [area];
  for (const obstacle of viewport.obstacles ?? []) available = occupy(available, inset(obstacle,-gap));
  const eyeCenter = new Vector3(), p = new Vector3(), turn = new Matrix4(), relativeEye = new Matrix4();

  for (const [index,part] of parts.entries()) {
    output[index*4+3] = 1;
    if (!part.points.length) continue;
    eyeCenter.copy(part.center).applyMatrix4(localToEye);
    turn.makeRotationY(part.yaw);
    p.copy(part.center).applyMatrix4(turn).negate().add(part.center);
    relativeEye.multiplyMatrices(localToEye, turn.setPosition(p));
    let left=Infinity, top=Infinity, maxX=-Infinity, maxY=-Infinity, near=-Infinity;
    for (const point of part.points) {
      p.copy(point).applyMatrix4(relativeEye);
      if (part.fixed) {
        const x=cx-fx*p.x/p.z, y=cy+fy*p.y/p.z;
        left=Math.min(left,x); maxX=Math.max(maxX,x); top=Math.min(top,y); maxY=Math.max(maxY,y);
      } else {
        p.sub(eyeCenter);
        near=Math.max(near,p.z);
        // The oblique perspective term changes as the destination moves off-axis.
        // Bound both edges of the stage so a rigid part fits anywhere in its slot.
        const a=fx*p.x+(area.x-cx)*p.z, b=fx*p.x+(right(area)-cx)*p.z;
        const c=-fy*p.y+(area.y-cy)*p.z, d=-fy*p.y+(bottom(area)-cy)*p.z;
        left=Math.min(left,a,b); maxX=Math.max(maxX,a,b);
        top=Math.min(top,c,d); maxY=Math.max(maxY,c,d);
      }
    }
    if (part.fixed) {
      available=occupy(available,inset({x:left,y:top,width:maxX-left,height:maxY-top},-2*gap));
      continue;
    }
    const [sx,sy]=sector(part);
    const broad=(maxX-left)/width+(maxY-top)/height > .65;
    const priority=part.name.endsWith("yol lastiği") || part.name === "Sele kılıfı" ? 1.28 :
      broad && part.system !== "electrical" ? 1.09 : part.detail === 3 ? .98 : 1;
    profiles.push({index,left:Math.min(left,0),right:Math.max(maxX,0),top:Math.min(top,0),bottom:Math.max(maxY,0),
      near,depth:-eyeCenter.z,priority,targetX:area.x+sx*area.width,targetY:area.y+sy*area.height});
  }
  profiles.sort((a,b) => importance(b)-importance(a) || a.index-b.index);
  function importance(v: Profile) { return Math.max(v.right-v.left,v.bottom-v.top)*v.priority/v.depth; }
  const storeDestination = (q: Profile, x: number, y: number, depth: number) => {
    p.set((x-cx)*depth/fx,-(y-cy)*depth/fy,-depth).applyMatrix4(eyeToLocal).sub(parts[q.index].center);
    output[q.index*4]=p.x; output[q.index*4+1]=p.y; output[q.index*4+2]=p.z;
  };

  // All parts keep their physical dimensions. Dense layouts send the extracted
  // pieces further into the shop. The camera and the welded frame stay put.
  function pack(scale: number) {
    let free = available;
    for (const q of profiles) {
      const depth=q.depth/Math.min(1,scale*q.priority);
      const denominator=Math.max(.02,depth-q.near);
      const beforeX=gap/2-q.left/denominator, beforeY=gap/2-q.top/denominator;
      const w=(q.right-q.left)/denominator+gap, h=(q.bottom-q.top)/denominator+gap;
      let score=Infinity, bestX=0, bestY=0;
      for (const slot of free) {
        if (w > slot.width || h > slot.height) continue;
        const x=clamp(q.targetX-beforeX,slot.x,right(slot)-w);
        const y=clamp(q.targetY-beforeY,slot.y,bottom(slot)-h);
        const dx=(x+beforeX-q.targetX)/area.width, dy=(y+beforeY-q.targetY)/area.height;
        const shortSide=Math.min((slot.width-w)/area.width,(slot.height-h)/area.height);
        const cost=dx*dx+dy*dy+.028*shortSide;
        if (cost < score) { score=cost; bestX=x; bestY=y; }
      }
      if (score===Infinity) return false;
      free=occupy(free,{x:bestX,y:bestY,width:w,height:h});
      storeDestination(q,bestX+beforeX,bestY+beforeY,depth);
    }
    return true;
  }
  // Start from an area estimate. Every accepted layout has a real positive
  // gutter, including the smallest clips, cable ends and retaining washers.
  const occupiedArea=profiles.reduce((a,q)=>a+(q.right-q.left)*(q.bottom-q.top)*(q.priority/q.depth)**2,0);
  let scale=Math.min(1,Math.sqrt(.7*area.width*area.height/Math.max(1,occupiedArea)));
  for (let attempt=0;attempt<8;attempt++) {
    if (pack(scale)) return output;
    scale *= .86;
  }
  // An unusually narrow area (e.g. a split window with enlarged text) can
  // leave only one strip clear of the frame and controls. Give every part a
  // complete, distinct cell in that strip. Never return a half-filled packing.
  const strip = available.reduce<Rect|undefined>((best,r) =>
    !best || r.width*r.height > best.width*best.height ? r : best,undefined);
  if (strip && profiles.length) {
    const cols=clamp(Math.ceil(Math.sqrt(profiles.length*strip.width/strip.height)),1,profiles.length);
    const rows=Math.ceil(profiles.length/cols), w=strip.width/cols, h=strip.height/rows;
    const clearance=Math.min(gap,.18*Math.min(w,h));
    profiles.sort((a,b)=>a.targetY-b.targetY||a.targetX-b.targetX||a.index-b.index);
    for (const [i,q] of profiles.entries()) {
      const depth=Math.max(q.depth,q.near+Math.max((q.right-q.left)/(w-clearance),(q.bottom-q.top)/(h-clearance)));
      const x=strip.x+(i%cols+.5)*w-(q.left+q.right)/(2*(depth-q.near));
      const y=strip.y+(Math.floor(i/cols)+.5)*h-(q.top+q.bottom)/(2*(depth-q.near));
      storeDestination(q,x,y,depth);
    }
  }
  return output;
}

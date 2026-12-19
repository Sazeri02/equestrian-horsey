import assert from 'node:assert/strict'
import * as T from 'three'
import {plantedSoil,thatch} from '../web/bank'
import {earth} from '../web/perimeter'
import {garden} from '../web/park'

const tile=new Uint8ClampedArray(256*256*4)
thatch(tile)
let dx=0,dy=0,wrapX=0,wrapY=0
const green=(x:number,y:number)=>tile[4*((y&255)*256+(x&255))+1]
for(let y=0;y<256;y++)for(let x=0;x<256;x++){
 const u=Math.abs(green(x,y)-green(x+1,y)),v=Math.abs(green(x,y)-green(x,y+1))
 dx+=u;dy+=v
 if(x===255)wrapX+=u
 if(y===255)wrapY+=v
}
console.log('Tile gradient and wrap',dx/dy,256*wrapX/dx,256*wrapY/dy)
assert.ok(dx/dy>.95&&dx/dy<1.05&&256*wrapX<1.3*dx&&256*wrapY<1.3*dy)

const plan=garden(0),ray=new T.Raycaster(),texture=new T.Texture()
function banks(low:boolean,dress?:ReturnType<typeof plantedSoil>){
 const root=new T.Group()
 for(const side of [0,1,3]){
  const g=new T.Group()
  g.position.set(side===0?0:side===1?-45:45,0,side===0?-60:0)
  g.rotation.y=side*Math.PI/2
  root.add(g)
  if(side===0){
   earth(g,-60.7,-40.3,6.96,low,texture,false,dress)
   earth(g,-33.7,60.7,6.96,low,texture,true,dress)
  }else earth(g,-75.7,75.7,6.96,low,texture,false,dress)
 }
 root.updateMatrixWorld(true)
 return root.children.flatMap(o=>o.children) as T.Mesh[]
}
function floor(meshes:T.Mesh[],x:number,z:number){
 ray.ray.origin.set(x,20,z);ray.ray.direction.set(0,-1,0)
 return ray.intersectObjects(meshes)
}
function tilt(hits:ReturnType<typeof floor>){
 const [a,b]=hits.map(h=>h.normal!.transformDirection(h.object.matrixWorld))
 return a.angleTo(b)*180/Math.PI
}
for(const low of [true,false]){
 const before=banks(low),after=banks(low,plantedSoil(plan)),bare=banks(low,plantedSoil([]))
 assert.equal(after.length,before.length)
 for(const [j,m] of after.entries())assert.deepEqual(m.geometry.index!.array,before[j].geometry.index!.array)
 let start=0,end=0,count=0,maxUV=0
 // Shoot down through both surfaces at the diagonal, avoiding grid edges.
 for(const side of [-1,1])for(let i=0;i<40;i++){
  const d=4.6+i*.24,x=side*(45+d),z=-60-d
  const old=floor(before,x,z),now=floor(after,x,z)
  start+=tilt(old);end+=tilt(now);count++
  maxUV=Math.max(maxUV,now[0].uv!.distanceTo(now[1].uv!))
 }
 let min=Infinity,max=-Infinity,roots=0
 for(const p of plan)if(p.y||p.z< -60&&Math.abs(p.x)>45){
  const ground=floor(after,p.x,p.z)[0]
  if(!p.y){
   if(p.kind!=='scrub')assert.ok(!ground||ground.point.y<=0)
   continue
  }
  const margin=ground.point.y-p.y
  min=Math.min(min,margin);max=Math.max(max,margin);roots++
 }
 // Compare the same vertices before and after accounting for roots.
 let clean=0,planted=0
 const point=new T.Vector3(),shrubs=plan.filter(t=>t.y&&t.z> -76)
 for(const [j,m] of after.entries()){
  const {position:p,color}=m.geometry.attributes
  for(let i=0;i<p.count;i++){
   point.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld)
   if(!shrubs.some(t=>(t.x-point.x)**2+(t.z-point.z)**2<.25*t.w*t.w))continue
   clean+=bare[j].geometry.attributes.color.getY(i)
   planted+=color.getY(i)
  }
 }
 console.log({low,count,before:start/count,after:end/count,maxUV,roots,min,max,understory:planted/clean})
 assert.ok(end<start*.33&&maxUV<1e-5)
 assert.ok(roots===40&&min>0&&max<.6)
 assert.ok(planted>0&&planted<.55*clean)
}

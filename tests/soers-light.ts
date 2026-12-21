import * as T from 'three'
import assert from 'node:assert/strict'
import {soersProjection} from '../web/soers-light'
import {arenaLight,seatLight,westLane} from '../web/arena-light'
import {daylightAxis,mastShade} from '../web/mast'
import {coverMap} from '../web/cover'
import {V,rand} from '../web/mesh'

// Compare filtered coverage with world-space rays through the steel
// and cloth. The local triangle bounds only reject distant candidates.
const sun=daylightAxis(1),ray=new T.Ray(V(),sun.clone().normalize())
const {frame,cloth}=soersProjection(),target=V()
const faces:{a:T.Vector3,b:T.Vector3,c:T.Vector3,bounds:T.Box2,opacity:number}[]=[]
for(const root of [frame,cloth]){
 root.updateMatrixWorld(true)
 for(const o of root.children as T.Mesh[]){
  const g=o.geometry,p=g.attributes.position,f=g.index!
  for(let i=0;i<f.count;i+=3){
   const [a,b,c]=[0,1,2].map(j=>V().fromBufferAttribute(p,f.getX(i+j)).applyMatrix4(o.matrixWorld))
   const bounds=new T.Box2()
   for(const v of [a,b,c])bounds.expandByPoint(new T.Vector2(v.x-v.y*sun.x/sun.y,v.z-v.y*sun.z/sun.y))
   assert(bounds.max.x<-33.5)
   if(bounds.max.x>=-50&&bounds.max.y>=-65&&bounds.min.y<=65)faces.push({a,b,c,bounds,opacity:root===frame?1:184/255})
  }
 }
}
const w=576,h=768,step=90/w,light=arenaLight(1,false),mast=mastShade(1,false),cover=coverMap(1,false)
const rng=rand(472)
let checks=0,steel=0,linen=0,lit=0,worst=0
for(let i=0;i<384;i++){
 const u=i<240?Math.floor(rng()*60):i<300?-1-Math.floor(rng()*25):Math.floor(rng()*74)-24
 const v=i<300?Math.floor(5+rng()*(h-10)):i%2?h+Math.floor(rng()*24):-1-Math.floor(rng()*24)
 const x=(u+.5)*step-45,z=(v+.5)*step-60
 const centre=new T.Vector2(x,z)
 const candidates=faces.filter(f=>f.bounds.distanceToPoint(centre)<.35)
 let expected=0
 for(let a=0;a<12;a++)for(let b=0;b<12;b++){
  ray.origin.set(x+(a-5.5)*step/4,0,z+(b-5.5)*step/4)
  const hit=candidates.find(t=>ray.intersectTriangle(t.a,t.b,t.c,false,target))
  expected+=hit?.opacity??0
  if(!hit)lit++
  else if(hit.opacity===1)steel++
  else linen++
  checks++
 }
 const value=light(x,z)
 worst=Math.max(worst,Math.abs(value-(1-.49*expected/144)))
 const combined=Math.max(1-value,mast(x,z))*1.94
 if(v>=0&&v<h&&u>=0)assert(Math.abs(cover.pixels[u+w*v]/255-combined)<.5/255+1e-6)
}
console.log({checks,faces:faces.length,steel,linen,lit,worst})
assert(worst<.004)
assert(steel>500&&linen>4000&&lit>12000)
assert(light(-44.8,0)<.68&&light(-44.8,59)===1)

const lane=westLane()
assert(lane(-46.6,1,-16)>.65&&lane(46.6,1,-16)===0)
const penumbra=seatLight('cable',1,-54,0,sun,false)
assert(penumbra>.5&&penumbra<.75)
assert(seatLight('cable',1,-55.75,0,sun,false)>.99)
assert(seatLight('cable',1,-45,0,sun,false)<.4)
assert(seatLight('cable',3,52,4,sun,false)>.99)
assert(seatLight('cable',3,36,4,sun,false)<.4)

import assert from 'node:assert/strict'
import * as T from 'three'
import {roofShadow} from '../web/roof-shadow'
import {barrelFrame,palaceLight} from '../web/glass-roof'
import {V,rand} from '../web/mesh'
import {daylightAxis} from '../web/mast'
import {coverMap} from '../web/cover'

// Independently intersect rays with the local boxes of the displayed
// frame, including the slender glazing bars, deck ribs and diagonals.
const frame=new T.Group(),panes=new T.Group(),key=daylightAxis(5)
barrelFrame(frame,panes)
assert.equal(panes.children.length,960)
frame.updateMatrixWorld(true)
const plate=new T.Box3(V(-.5,-.5,-.5),V(.5,.5,.5))
const point=V(),ray=new T.Ray()
const members=frame.children.map(o=>{
 const bounds=new T.Box2(),p=new T.Vector2()
 for(const x of [-.5,.5])for(const y of [-.5,.5])for(const z of [-.5,.5]){
  point.set(x,y,z).applyMatrix4(o.matrixWorld)
  bounds.expandByPoint(p.set(point.x-point.y*key.x/key.y,point.z-point.y*key.z/key.y))
 }
 return {bounds,inverse:o.matrixWorld.clone().invert()}
})
const grid=roofShadow(frame,key)
const w=576,h=768,step=90/w,random=rand(50197)
const light=palaceLight(),cover=coverMap(5,false)
assert.equal(grid.length,w*h)
let min=1,max=0,total=0,checks=0,worst=0
// The distribution of three independent 3-tap box filters.
const k=[1,3,6,7,6,3,1]
for(let i=0;i<96;i++){
 const u=5+Math.floor((w-10)*random()),v=5+Math.floor((h-10)*random())
 const x=step*(u+.5)-45,z=step*(v+.5)-60
 const relevant=members.filter(a=>a.bounds.distanceToPoint(new T.Vector2(x,z))<1)
 let expected=0
 for(let j=-3;j<=3;j++)for(let l=-3;l<=3;l++){
  for(let s=0;s<4;s++)for(let t=0;t<4;t++){
   const a=x+(j+(s-1.5)/4)*step,b=z+(l+(t-1.5)/4)*step
   const hit=relevant.some(({inverse})=>{
    ray.origin.set(a,0,b).applyMatrix4(inverse)
    ray.direction.copy(key).transformDirection(inverse)
    return ray.intersectsBox(plate)
   })
   checks++
   if(hit)expected+=k[j+3]*k[l+3]/(16*729)
  }
 }
 const shade=grid[u+w*v]
 worst=Math.max(worst,Math.abs(shade-expected))
 assert(Math.abs(shade-expected)<.004)
 assert(Math.abs(cover.pixels[u+w*v]/255-1.94*(1-light(x,z)))<=.5/255+1e-6)
 min=Math.min(min,shade);max=Math.max(max,shade);total+=shade
}
assert(min<.01&&max>.5)
console.log({checks,members:members.length,min,max,mean:total/96,worst})

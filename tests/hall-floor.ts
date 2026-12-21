import assert from 'node:assert/strict'
import * as T from 'three'
import {box,group,V,rand} from '../web/mesh'
import {bridgeMask} from '../web/hall-floor'
import {bridgeSamples} from '../web/bridge-light'

const scene=new T.Scene(),geometry:T.Matrix4[]=[],spots:T.Vector3[]=[]
const random=rand(74939),solid=new T.Box3(V(-.5,-.5,-.5),V(.5,.5,.5))
for(const [x,z] of [[-42,59],[41,-58],[15.5,33],[.2,-2.03],[-14,7.86],[28.7,14.44],[-24.1,-33]]){
 const base=group(scene,x,0,z)
 base.rotation.y=2*Math.PI*random()
 base.userData.fence=true
 const wing=group(base)
 for(const s of [-1,1]){
  box(wing,0x444444,s*2.08,1.04,0,.519,2.08,1.271)
  box(wing,0x777777,s*1.981,.54,.398,.633,1.08,.381)
  box(wing,0x777777,s*2.58,.416,.612,.711,.83,.581)
 }
 const rail=box(base,0xeeeeee,0,1.376,0,4,.104,.104)
 rail.userData.jumpingPole=true
 base.updateWorldMatrix(true,true)
 for(const part of wing.children){
  geometry.push(part.matrixWorld.clone().invert())
  spots.push(V().setFromMatrixPosition(part.matrixWorld))
 }
}
const w=720,scale=90/w
const {mask,projections,sources}=bridgeMask(scene,w)
const ray=new T.Ray(),point=V()
let rays=0,worst=0,partial=0,dark=0,lit=0
for(const o of spots)for(let sample=0;sample<170;sample++){
 const u=Math.floor((o.x+45+random()*3-1.5)/scale)
 const v=Math.floor((o.z+60+random()*3-1.5)/scale)
 if(u<0||u>=w||v<0||v>=w*4/3)continue
 const x=(u+.5)*scale-45,z=(v+.5)*scale-60
 let expected=0
 bridgeSamples(x,z,(dx,y,dz,gain)=>{
  rays++
  const hit=geometry.some(m=>{
   ray.origin.set(x,0,z).applyMatrix4(m)
   ray.direction.set(dx,y,dz).transformDirection(m)
   return ray.intersectBox(solid,point)!==null
  })
  if(hit)expected+=gain
 })
 if(expected>.999)dark++
 else if(expected<.001)lit++
 else partial++
 worst=Math.max(worst,Math.abs(expected-mask[u+v*w]/255))
}
console.log({rays,worst,partial,dark,lit,sources,projections})
assert(worst<.5/255+.00001&&partial>1200&&dark>250&&lit>1000)
// Duplicate fixed objects, hide the moving poles, and confirm identical
// coverage even under the portion where two silhouettes overlap.
for(const base of scene.children){
 base.children[1].visible=false
 base.add(base.children[0].clone())
}
assert.deepEqual(bridgeMask(scene,w).mask,mask)

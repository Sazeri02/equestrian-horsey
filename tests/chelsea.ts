import assert from 'node:assert/strict'
import * as T from 'three'
import {masonry} from '../web/masonry'
import {chelsea} from '../web/chelsea'
import {group,V,bake,withDetail} from '../web/mesh'

for(const low of [true,false])withDetail(low,()=>{
 const root=new T.Group(),work=masonry(),glass:T.Vector3[]=[]
 const ray=new T.Raycaster()
 const front=group(root,0,0,0)
 chelsea(front,45,false,0,work,0x152853,0xc2a56a)
 front.updateMatrixWorld(true)
 front.traverse(o=>{
  if(o.userData.glazed)glass.push(o.getWorldPosition(V()))
 })
 const windows=glass.filter(p=>p.y>7&&p.y<16)
 assert.equal(windows.length,60)
 assert.equal(glass.filter(p=>p.y>16).length,11)
 assert.equal(glass.filter(p=>p.y<7).length,30)
 // Cast through the tympanum off the centreline, where an open
 // triangle would expose the gallery wall or the base of the drum.
 bake(root,true,44);work.finish(root)
 root.updateMatrixWorld(true)
 const brick=root.children.filter(o=>o.userData.masonry)
 const cast=(p:T.Vector3,surfaces=root.children)=>{
  ray.set(p,V(0,0,-1))
  return ray.intersectObjects(surfaces,false)[0]?.distance??Infinity
 }
 for(const point of windows){
  const p=point.clone().add(V(0,0,2))
  assert.equal(cast(p,brick),Infinity)
  for(const k of [-1,1])assert(Math.abs(cast(p.clone().add(V(k*1.13,0,0)),brick)-1.78)<.001)
 }
 let filled=0
 for(let x=-9.5;x<=9.5;x+=.5)for(let h=16.55;h<20.17-.35*Math.abs(x);h+=.2){
  const distance=cast(V(x,h,0))
  assert(distance<16.6&&distance>15,'Open pediment at '+[x,h])
  filled++
 }
 // Louvered drum, copper roof and the weather vane.
 for(const h of [21.4,23.85,25.67,26.65,31.39])assert(cast(V(0,h,0))<24)
 console.log({low,panes:glass.length,filled})
})

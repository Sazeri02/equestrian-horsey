import {matrix} from '../web/lamps'
import * as T from 'three'
import assert from 'node:assert/strict'
import {cabinet} from '../web/timing'

for(const [w,h,depth,border,gap,panelW,panelH] of [
 matrix,
 [11.15,7.57,.882,.35,.023,10.5,7],
 [16.9,6.1,.63,.257,.01,16.45,5.61]
]){
 const model=new T.Group()
 cabinet(model,0x101820,0,0,-gap,w,h,depth,border)
 model.updateMatrixWorld(true)
 const behind=(x:number,y:number)=>{
  const ray=new T.Raycaster(new T.Vector3(x,y,1),new T.Vector3(0,0,-1))
  return ray.intersectObject(model)[0].distance-1
 }
 const bounds=new T.Box3().setFromObject(model)
 assert.ok(Math.abs(bounds.max.z+gap)<1e-6&&Math.abs(bounds.min.z+gap+depth)<1e-6)
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
  const z=behind(i*panelW*.12,j*panelH*.12)
  assert.ok(z>.19)
  // Difference in quantized depth at a 4 cm near plane.
  for(const distance of [80,120,150,200]){
   const code=(d:number)=>Math.round((1-.04/d)*16777215)
   assert.ok(code(distance+z)>code(distance))
  }
 }
 for(const side of [-1,1]){
  assert.ok(Math.abs(behind(side*(w-.1)/2,0)-gap)<1e-6)
  assert.ok(Math.abs(behind(0,side*(h-.1)/2)-gap)<1e-6)
 }
 console.log('Panel',panelW,'m. Centre depth',behind(0,0))
}

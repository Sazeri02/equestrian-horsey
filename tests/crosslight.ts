import {strict as assert} from 'node:assert'
import {Vector3,Vector2} from 'three'
import {projectBank} from '../web/crosslight'
const q=new Vector2()
let taps=0,reach=0
for(const x of [-45,-21,0,21,45])for(const z of [-60,-19,0,19,60]){
 for(const u of [-50,50])for(const v of [-57,57]){
  const light=new Vector3(u-x,21,v-z)
  for(const h of [0,.04,.314,1.15,1.68,2.48,3.27]){
   const p=new Vector3(.4,h,-.3)
   projectBank(p,light,q)
   if(!h)assert.deepEqual(q.toArray(),[p.x,p.z])
   const ray=p.clone().sub(light)
   const hit=new Vector3(q.x,0,q.y).sub(light)
   assert(ray.angleTo(hit)<1e-7&&hit.length()>=ray.length())
   reach=Math.max(reach,q.length())
   taps++
  }
 }
}
console.log({taps,reach})

// The WebGPU graph must retain the live world-space centre, including
// after a seek, and give the previous fragment output back on release.
import {MeshLambertNodeMaterial,MeshStandardNodeMaterial} from 'three/webgpu'
import {CanvasTexture} from 'three'
import {vec4} from 'three/tsl'
import {bankLight} from '../web/gpu-soil'
for(const material of [new MeshLambertNodeMaterial(),new MeshStandardNodeMaterial()]){
 const mask=new CanvasTexture(),centre=new Vector2(31,29)
 const base=material instanceof MeshStandardNodeMaterial?vec4(.4,.6,.1,1):null
 material.outputNode=base
 const release=bankLight(material,mask,centre)
 const out=material.outputNode
 assert(out&&out!==base)
 const values=new Set()
 out.traverse(node=>{
  values.add(node)
  if('value' in node)values.add(node.value)
 })
 centre.set(-21,-37)
 assert(values.has(centre)&&values.has(mask))
 if(base)assert(values.has(base))
 release()
 assert.equal(material.outputNode,base)
 material.dispose()
 mask.dispose()
}

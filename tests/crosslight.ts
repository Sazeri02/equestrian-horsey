import {strict as assert} from 'node:assert'
import {Vector3,Vector2,Group} from 'three'
import {projectBank,tailTrace} from '../web/crosslight'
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

// The tail is posed in spine coordinates. Check the live dock, tip,
// curvature and replay seeking independently of the floor texture.
import {plume} from '../web/tail'
for(const low of [false,true])for(let mount=0;mount<6;mount++){
 const hair=plume(new Group(),low,mount),trace=tailTrace(hair)
 const dock=new Vector3(.026,.043,-.018)
 function sample(t:number){
  hair.set(7+t,8,1.7+9*t,.14,.46,0,0,t,1,-.23,dock,.94)
  const samples=trace()
  assert.equal(samples.length,8)
  assert.ok(samples[7].centre.distanceTo(hair.ends[0])<1e-6)
  assert.ok(samples[0].centre.distanceTo(dock.clone().add(new Vector3(-.904,1.506,0)))<1e-6)
  return samples.map(s=>s.centre.clone())
 }
 const crest=sample(.125)
 let maxError=0
 for(let k=-12;k<24;k++){
  const points=sample(k/40)
  for(let i=1;i<7;i++){
   const along=points[7].clone().sub(points[0]).normalize()
   const miss=points[i].clone().sub(points[0]).cross(along).length()
   maxError=Math.max(maxError,miss)
  }
 }
 assert.ok(maxError>.12)
 assert.deepEqual(sample(.125),crest)
 console.log({low,mount,maxError})
}

// Every point on the projected ellipse has a ray tangent to the
// sphere. Verify across both directions and the field extremities.
import {bankEllipse} from '../web/crosslight'
let tangentError=0,edges=0
for(const x of [-95,-32,0,95])for(const z of [-117,0,48,117]){
 const bank=new Vector3(x,21,z)
 for(const height of [1.2,2.3,3.5])for(const r of [.104,.17,.36]){
  const centre=new Vector3(.16,height,-.31)
  const {major,minor,angle}=bankEllipse(centre,bank,r,q)
  assert.ok(major>=minor&&minor>=r)
  for(let i=0;i<32;i++){
   const a=2*Math.PI*i/32,u=major*Math.cos(a),v=minor*Math.sin(a)
   const point=new Vector3(q.x+Math.cos(angle)*u-Math.sin(angle)*v,0,q.y+Math.sin(angle)*u+Math.cos(angle)*v)
   const ray=point.sub(bank).normalize()
   const gap=centre.clone().sub(bank).cross(ray).length()
   tangentError=Math.max(Math.abs(gap-r),tangentError)
   edges++
  }
 }
}
assert.ok(tangentError<1e-11)
console.log({edges,tangentError})

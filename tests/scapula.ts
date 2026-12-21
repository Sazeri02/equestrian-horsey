import {armReach,elbow} from '../web/elbow'
import {forearm,tendons} from '../web/tendons'
import {blades,excursion} from '../web/scapula'
import {definition,guard} from '../web/guard'
import {hinge} from '../web/pelvis'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mounts} from '../content/circuit'
import {mountBody} from '../web/conformation'
import {cinematicModel} from '../web/detail'
import {fitted} from '../web/skin'

const run=async(name:string,arm=false)=>{
 const bytes=readFileSync('public/'+name+'.glb')
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 for(const rich of (name==='thalia'?[false,true]:[false])){
  const horse=(rich?cinematicModel(scene):scene).getObjectByName('Thalia') as T.SkinnedMesh
  const source=rich?horse.geometry:fitted(horse.geometry)
  let minimum=1,maximum=1,cosine=1,tip=0,peak=0,moved=0
  for(const [mount] of mounts.entries()){
   const g=horse.geometry=mountBody(source.clone(),mount)
   if(arm){forearm(g);tendons(g)}
   definition(g,name==='thalia-lite')
   const swivel=hinge(horse),slide=blades(horse),set=arm?elbow(horse):slide
   const base=arm?5:3
   const angle=new T.Vector3(.017,-.02,.006)
   set(-1,1);set(1,-1);swivel(angle)
   assert.deepEqual(horse.morphTargetInfluences,[...angle.toArray(),...(arm?[0,0]:[]),1,-1])
   const p=g.attributes.position,tri=g.index!.array
   const v=new T.Vector3(),d=v.clone(),q=v.clone(),n=v.clone()
   const delta=(i:number)=>d.fromBufferAttribute(g.morphAttributes.position[p.getZ(i)<0?base:base+1],i)
   const mobile=new Set<number>()
   for(let i=0;i<p.count;i++){
    const side=p.getZ(i)<0
    assert.equal(v.fromBufferAttribute(g.morphAttributes.position[side?base+1:base],i).length(),0)
    const l=delta(i).length()
    if(!l)continue
    mobile.add(i)
    if(arm)assert.ok(p.getX(i)>.225&&p.getX(i)<.782&&p.getY(i)>.71&&p.getY(i)<1.19&&Math.abs(p.getZ(i))>.03)
    else assert.ok(p.getX(i)>.32&&p.getX(i)<.899&&p.getY(i)>.87&&p.getY(i)<1.62&&Math.abs(p.getZ(i))>.06)
    const dn=v.fromBufferAttribute(g.morphAttributes.normal[side?base:base+1],i)
    assert.ok(Math.abs(dn.dot(q.fromBufferAttribute(g.attributes.normal,i)))<1e-6)
    tip=Math.max(tip,dn.length());peak=Math.max(peak,l)
   }
   assert.ok(mobile.size>100)
   moved+=mobile.size
   const edge=(i:number,j:number,u:number)=>v.fromBufferAttribute(p,j).sub(q.fromBufferAttribute(p,i)).addScaledVector(delta(j),u).addScaledVector(delta(i),-u)
   const one=v.clone(),two=v.clone(),area=v.clone()
   for(let t=0;t<tri.length;t+=3){
    const i=tri[t],j=tri[t+1],k=tri[t+2]
    if(!mobile.has(i)&&!mobile.has(j)&&!mobile.has(k))continue
    const face=(u:number)=>area.crossVectors(one.copy(edge(i,j,u)),two.copy(edge(i,k,u)))
    n.copy(face(0))
    if(n.lengthSq()<1e-18)continue
    for(const u of [-1,1]){
     const f=face(u),ratio=f.length()/n.length()
     minimum=Math.min(minimum,ratio);maximum=Math.max(maximum,ratio)
     cosine=Math.min(cosine,f.dot(n)/(n.length()*f.length()))
    }
   }
   if(rich){
    const {hair,roots}=guard(horse,new T.Color(),new T.Vector3())
    hinge(hair);blades(hair);if(arm)elbow(hair)
    for(const [k,i] of roots.entries())for(const j of [base,base+1]){
     v.fromBufferAttribute(g.morphAttributes.position[j],i)
     assert.ok(v.equals(d.fromBufferAttribute(hair.geometry.morphAttributes.position[j],3*k)))
    }
    hair.removeFromParent()
   }
  }
  console.log({name,rich,arm,minimum,maximum,cosine,tip,peak,moved})
  if(arm)assert.ok(peak>.02&&peak<.036&&tip<.6)
  else assert.ok(peak>.025&&peak<.038&&tip<.5)
  assert.ok(minimum>.50&&maximum<1.55&&cosine>.7)
 }
}
const frame=new T.Matrix4().makeRotationZ(-.7).setPosition(12,-2,7)
const bind=new T.Vector3(.569,1.238,.167),end=bind.clone().addScalar(.123)
assert.ok(Math.abs(excursion(frame.clone().invert(),bind,end.clone().applyMatrix4(frame))-excursion(new T.Matrix4(),bind,end))<1e-12)
assert.equal(armReach(frame,frame,frame),0)
const u=new T.Matrix4().makeRotationZ(.47),f=new T.Matrix4().makeRotationZ(.18)
assert.ok(Math.abs(armReach(frame,u.clone().premultiply(frame),f.clone().premultiply(frame))-armReach(new T.Matrix4(),u,f))<1e-12)
await run('thalia-lite',true)
await run('thalia',true)
await run('thalia-lite')
await run('thalia')

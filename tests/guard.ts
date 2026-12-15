import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cinematicModel} from '../web/detail'
import {mounts} from '../content/circuit'
import {definition,guard} from '../web/guard'
import {mountBody} from '../web/conformation'

const raw=readFileSync('public/thalia.glb')
const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')
const horse=cinematicModel(scene).getObjectByName('Thalia') as T.SkinnedMesh
const source=horse.geometry,a=new T.Vector3(),b=a.clone(),c=a.clone(),original=a.clone(),normal=a.clone()
for(const [which,[name]] of mounts.entries()){
 const rest=mountBody(source,which)
 const body=horse.geometry=definition(rest.clone())
 const {hair,roots}=guard(horse,new T.Color(),a)
 assert.equal(horse.skeleton,hair.skeleton)
 const p=body.attributes.position,q=hair.geometry.attributes.position
 assert.equal(p.count+q.count,200001)
 assert.equal(body.index!.count/3+q.count/3,358333)
 assert.equal(roots.length,8333)
 assert.equal(new Set(roots).size,roots.length)
 let minDot=1,area=Infinity,peak=0
 const idx=body.index!.array
 for(let i=0;i<idx.length;i+=3){
  const cross=(g:T.BufferGeometry,out:T.Vector3)=>{
   const v=g.attributes.position
   a.fromBufferAttribute(v,idx[i]);b.fromBufferAttribute(v,idx[i+1]);c.fromBufferAttribute(v,idx[i+2])
   out.crossVectors(b.sub(a),c.sub(a)).normalize()
  }
  cross(rest,original);cross(body,normal)
  minDot=Math.min(minDot,normal.dot(original))
 }
 assert(minDot>.8,String(minDot))
 for(const [k,j] of roots.entries()){
  a.fromBufferAttribute(q,k*3);b.fromBufferAttribute(q,k*3+1);c.fromBufferAttribute(q,k*3+2)
  assert(a.equals(original.fromBufferAttribute(p,j)))
  peak=Math.max(peak,a.distanceTo(c))
  area=Math.min(area,b.sub(a).cross(c.sub(a)).length()*5e5)
  for(let m=0;m<3;m++)for(const key of ['skinIndex','skinWeight']){
   const v=body.attributes[key],h=hair.geometry.attributes[key]
   for(let t=0;t<4;t++)assert(Math.abs(h.getComponent(3*k+m,t)-v.getComponent(j,t))<1e-7)
  }
 }
 assert(peak<.016&&area>.12)
 console.log(name,{minDot,peak,area})
 hair.removeFromParent()
}

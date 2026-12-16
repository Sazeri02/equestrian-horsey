import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import * as T from 'three'
import {mounts} from '../content/circuit'
import {mountBody} from '../web/conformation'
import {tendons} from '../web/tendons'
import {softenWithers} from '../web/withers'

const bytes=readFileSync('public/thalia-lite.glb')
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const src=(scene.getObjectByName('Thalia') as T.SkinnedMesh).geometry
for(const [mount] of mounts.entries()){
 const g=mountBody(src.clone(),mount)
 tendons(g)
 const before=g.clone()
 softenWithers(g)
 for(const [name,a] of Object.entries(before.attributes))if(name!=='normal')
  assert.deepEqual(g.attributes[name].array,a.array)
 const {normal:n,position:p}=g.attributes,old=before.attributes.normal
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),indices=g.index!.array
 let changed=0,minCos=1
 for(let i=0;i<p.count;i++){
  a.fromBufferAttribute(n,i);b.fromBufferAttribute(old,i)
  if(a.equals(b))continue
  c.fromBufferAttribute(p,i)
  assert.ok(c.y>1.39&&c.y<1.86&&c.x>.09&&c.x<.72)
  assert.ok(Math.abs(a.length()-1)<1e-6)
  minCos=Math.min(minCos,a.dot(b))
  changed++
 }
 const gradient=(normal:typeof n)=>{
  let peak=0
  for(let k=0;k<indices.length;k++){
   const i=indices[k],j=indices[k%3===2?k-2:k+1]
   c.fromBufferAttribute(p,i)
   if(c.y<1.47||c.x<.18||c.x>.60||Math.abs(c.z)>.19)continue
   const angle=a.fromBufferAttribute(normal,i).angleTo(b.fromBufferAttribute(normal,j))
   const length=a.fromBufferAttribute(p,j).distanceTo(c)
   peak=Math.max(peak,angle*1.8/(Math.PI*length))
  }
  return peak
 }
 const initial=gradient(old),end=gradient(n)
 console.log({mount,changed,minCos,initial,end})
 assert.ok(changed>400&&minCos>.87)
 assert.ok(end<initial*.75)
}

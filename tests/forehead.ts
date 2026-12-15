import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {cinematicModel} from '../web/detail'
import {fitted} from '../web/skin'
import {forehead} from '../web/orbit'
import {mountBody} from '../web/conformation'

const a=new T.Vector3(),b=a.clone(),c=a.clone(),normal=a.clone()
function face(p:T.BufferAttribute|T.InterleavedBufferAttribute,i:number,j:number,k:number){
 a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,j);c.fromBufferAttribute(p,k)
 return b.sub(a).cross(c.sub(a))
}
for(const file of ['thalia-lite','thalia']){
 const raw=readFileSync('public/'+file+'.glb')
 const base=(await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')).scene
 for(const model of file==='thalia'?[base,cinematicModel(base)]:[base]){
  const horse=model.getObjectByName('Thalia') as T.SkinnedMesh
  const src=horse.skeleton.bones.length===21?fitted(horse.geometry):horse.geometry
  const p=src.attributes.position,t=src.index!.array
  for(let mount=0;mount<6;mount++){
   const g=mountBody(src,mount).clone(),q=g.attributes.position
   forehead(g,file==="thalia-lite")
   let least=1,ratio=1,count=0
   const moved=new Set<number>(),depth=[0,0]
   for(let j=0;j<p.count;j++){
    const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
    if(x<1.10)continue
    const dx=x-q.getX(j),dz=z-q.getZ(j)
    if(!dx&&!dz)continue
    assert(y>1.914&&y<2.012&&x>1.139&&Math.abs(z)>.019&&q.getY(j)===y)
    assert(Math.abs(dz)<.0151&&Math.abs(dx)<.0321)
    const side=Number(z>0)
    depth[side]=Math.max(depth[side],dx*1000)
    moved.add(j)
   }
   for(let k=0;k<t.length;k+=3){
    const i=t[k],j=t[k+1],l=t[k+2]
    if(!moved.has(i)&&!moved.has(j)&&!moved.has(l))continue
    count++
    normal.copy(face(p,i,j,l))
    const curr=face(q,i,j,l)
    ratio=Math.min(ratio,curr.length()/normal.length())
    least=Math.min(least,normal.normalize().dot(curr.normalize()))
   }
   console.log(file,horse.skeleton.bones.length,mount,count,least,ratio,depth)
   assert(count>60&&depth.every(n=>n>24))
   assert(least>.7&&ratio>.45)
  }
 }
}

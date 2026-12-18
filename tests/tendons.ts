import {tendons} from '../web/tendons'
import {definition} from '../web/guard'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mounts} from '../content/circuit'
import {mountBody} from '../web/conformation'
import {cinematicModel} from '../web/detail'
import {fitted} from '../web/skin'

for(const name of ['thalia-lite','thalia']){
 const bytes=readFileSync('public/'+name+'.glb')
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 for(const rich of name==='thalia'?[false,true]:[false]){
  const horse=(rich?cinematicModel(scene):scene).getObjectByName('Thalia') as T.SkinnedMesh
  const source=rich?horse.geometry:fitted(horse.geometry)
  let min=1,max=1,dot=1,peak=0,faces=0,position=''
  for(const [mount] of mounts.entries()){
   const rest=mountBody(source.clone(),mount),g=rest.clone()
   tendons(g)
   definition(g,name==='thalia-lite')
   definition(rest,name==='thalia-lite')
   for(const attr of ['skinIndex','skinWeight'])assert.deepEqual(rest.attributes[attr].array,g.attributes[attr].array)
   const a=new T.Vector3(),b=a.clone(),c=a.clone(),one=a.clone(),two=a.clone()
   const p=g.attributes.position,q=rest.attributes.position,tri=g.index!.array
   const delta=new Uint8Array(p.count),moved=[0,0,0,0]
   for(let i=0;i<p.count;i++){
    const d=a.fromBufferAttribute(p,i).distanceTo(b.fromBufferAttribute(q,i))
    if(!d)continue
    assert.ok(b.y>.103&&b.y<.991)
    peak=Math.max(peak,d);delta[i]=1
    if(d>.002)moved[Number(b.x>0)+2*Number(b.z>0)]++
   }
   assert.ok(Math.min(...moved)>50)
   for(let t=0;t<tri.length;t+=3){
    const i=tri[t],j=tri[t+1],k=tri[t+2]
    if(!delta[i]&&!delta[j]&&!delta[k])continue
    const face=(v:typeof p,out:T.Vector3)=>{
     a.fromBufferAttribute(v,i);b.fromBufferAttribute(v,j);c.fromBufferAttribute(v,k)
     return out.crossVectors(b.sub(a),c.sub(a))
    }
    face(q,one);face(p,two);faces++
    const ratio=two.length()/one.length(),cos=two.dot(one)/(one.length()*two.length())
    min=Math.min(min,ratio);max=Math.max(max,ratio)
    if(cos<dot)position=a.toArray().map(x=>x.toFixed(3)).join(',')
    dot=Math.min(dot,cos)
   }
  }
  assert.ok(min>.55&&max<1.65&&dot>.80&&peak<.015)
  console.log({name,rich,min,max,dot,peak,faces,position})
 }
}

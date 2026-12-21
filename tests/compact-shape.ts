import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mountBody} from '../web/conformation'
import {fitted} from '../web/skin'
import {definition} from '../web/guard'
import {forearm,tendons} from '../web/tendons'
import {softenWithers} from '../web/withers'
import {forehead} from '../web/orbit'

const file=readFileSync('public/thalia-lite.glb')
const model=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
const source=fitted((model.scene.getObjectByName('Thalia') as T.SkinnedMesh).geometry)
const a=new T.Vector3(),b=a.clone(),c=a.clone(),base=a.clone(),v=a.clone()
for(let m=0;m<6;m++){
 const body=mountBody(source.clone(),m)
 forehead(body,true)
 forearm(body)
 tendons(body)
 const rest=body.clone()
 definition(body,true)
 softenWithers(body)
 const p=body.attributes.position,q=rest.attributes.position
 let min=1,max=1,dot=1,displacement=0,count=0,coord=''
 for(let i=0;i<p.count;i++){
  const dist=a.fromBufferAttribute(p,i).distanceTo(b.fromBufferAttribute(q,i))
  if(!dist)continue
  count++
  assert.ok(b.y>.69&&b.x<1.14)
  displacement=Math.max(displacement,dist)
 }
 const tri=body.index!
 for(let i=0;i<tri.count;i+=3){
  const face=(attr:typeof p)=>{
   a.fromBufferAttribute(attr,tri.getX(i))
   b.fromBufferAttribute(attr,tri.getX(i+1))
   c.fromBufferAttribute(attr,tri.getX(i+2))
   return v.crossVectors(b.sub(a),c.sub(a))
  }
  base.copy(face(q))
  if(base.length()<1e-10)continue
  face(p)
  const ratio=v.length()/base.length(),cos=base.normalize().dot(v.normalize())
  if(cos<dot)coord=a.toArray().map(x=>x.toFixed(3)).join(',')
  min=Math.min(min,ratio);max=Math.max(max,ratio);dot=Math.min(dot,cos)
 }
 assert.ok(count>4300&&displacement>.014&&displacement<.017)
 assert.ok(min>.70&&max<1.45&&dot>.91)
 assert.deepEqual(body.index!.array,rest.index!.array)
 for(const key of ["skinIndex","skinWeight"])assert.deepEqual(body.attributes[key].array,rest.attributes[key].array)
 console.log({m,count,min,max,dot,displacement,coord})
}

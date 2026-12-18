import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mountBody} from '../web/conformation'
import {cinematicModel} from '../web/detail'
import {definition} from '../web/guard'
import {tendons} from '../web/tendons'

const a=new T.Vector3(),b=a.clone()
for(const compact of [false,true]){
 const file=readFileSync(compact?'public/thalia-lite.glb':'public/thalia.glb')
 const {scene}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
 for(const model of compact?[scene]:[scene,cinematicModel(scene)]){
  const source=(model.getObjectByName('Thalia') as T.SkinnedMesh).geometry
  for(let m=0;m<6;m++){
   const body=mountBody(source.clone(),m)
   tendons(body)
   const old=body.attributes._hide.clone()
   definition(body,compact)
   const {position:p,normal:n,_hide:h}=body.attributes
   const copy=body.clone()
   copy.computeVertexNormals()
   const prev=copy.attributes.normal
   let min=1,peak=0,count=[0,0],mid=0,mean=0,x0=0
   for(let i=0;i<p.count;i++){
    const y=p.getY(i),x=p.getX(i),z=p.getZ(i)
    a.fromBufferAttribute(n,i);b.fromBufferAttribute(prev,i)
    const k=a.dot(b),w=h.getX(i)-old.getX(i)
    for(let j=1;j<4;j++)assert.equal(h.getComponent(i,j),old.getComponent(i,j))
    assert.ok(w>=0&&h.getX(i)<=1&&Math.abs(a.length()-1)<1e-5)
    peak=Math.max(peak,w)
    if(w||a.distanceToSquared(b)>1e-10)
     assert.ok(x>-.955&&x<-.4&&y>.71&&y<1.22&&Math.abs(z)>.164)
    if(k>.99999)continue
    assert.ok(Number.isFinite(k)&&Math.abs(a.length()-1)<1e-5)
    min=Math.min(min,k)
    count[Number(z>0)]++
    if(Math.abs(x+.703)<.1&&Math.abs(y-.922)<.092&&Math.abs(z)>.2){mid++;mean+=k;x0+=h.getX(i)}
   }
   assert.ok(Math.min(...count)>180&&mid>65)
   assert.ok(min>.78&&mean/mid<.975&&mean/mid>.9)
   assert.ok(peak>.035&&peak<.6&&x0/mid>.87)
   console.log(m,p.count,count,min,mid,mean/mid,x0/mid,peak)
  }
 }
}
